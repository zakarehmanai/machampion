/**
 * Guest order access tests.
 *
 * Run: npm run test:orders
 *
 * Covers the two things standing between a stranger and a customer's order:
 * contact matching, and the signed access token. A regression in either is an
 * IDOR — guess a reference, read someone's order — so these are the cases that
 * matter most in the whole codebase.
 */

import assert from 'node:assert/strict';
import { contactMatches, contactKind, phoneTail, normaliseEmail } from '../lib/contact.ts';

let passed = 0;
function test(name: string, fn: () => void) {
  fn();
  passed++;
  console.log(`  PASS  ${name}`);
}

console.log('\n=== contact kind detection ===');

test('an address is an email', () => assert.equal(contactKind('bob@example.com'), 'email'));
test('a long number is a phone', () => assert.equal(contactKind('+92 302 405 7417'), 'phone'));
test('a local number is a phone', () => assert.equal(contactKind('03024057417'), 'phone'));
test('a short string is neither', () => assert.equal(contactKind('abc'), 'unknown'));
test('empty is neither', () => assert.equal(contactKind('   '), 'unknown'));

console.log('\n=== email matching ===');

const order = { email: 'Bob@Example.com', phone: '+92 302 405 7417' };

test('exact email matches', () => assert.equal(contactMatches('Bob@Example.com', order), true));
test('case is ignored', () => assert.equal(contactMatches('bob@example.com', order), true));
test('surrounding space is ignored', () =>
  assert.equal(contactMatches('  bob@example.com  ', order), true));
test('a different email does not match', () =>
  assert.equal(contactMatches('eve@example.com', order), false));
test('normaliseEmail lowercases and trims', () =>
  assert.equal(normaliseEmail('  A@B.COM '), 'a@b.com'));

console.log('\n=== phone matching ===');

test('the same number formatted differently matches', () =>
  assert.equal(contactMatches('0302 405 7417', order), true));
test('with country code matches', () =>
  assert.equal(contactMatches('+923024057417', order), true));
test('without country code matches', () =>
  assert.equal(contactMatches('3024057417', order), true));
test('a different number does not match', () =>
  assert.equal(contactMatches('+92 300 111 2222', order), false));
test('phoneTail keeps the last nine digits', () =>
  assert.equal(phoneTail('+92 302 405 7417'), '024057417'));

console.log('\n=== the rules that stop an order leaking ===');

test('an email is never matched against the phone column', () =>
  assert.equal(contactMatches('bob@example.com', { email: null, phone: '923024057417' }), false));

test('a phone is never matched against the email column', () =>
  assert.equal(contactMatches('923024057417', { email: 'bob@example.com', phone: null }), false));

test('an order with no contact details cannot be unlocked', () =>
  assert.equal(contactMatches('bob@example.com', { email: null, phone: null }), false));

test('an empty submission never matches an empty stored value', () =>
  assert.equal(contactMatches('', { email: null, phone: null }), false));

test('an empty submission never matches a real order', () =>
  assert.equal(contactMatches('', order), false));

test('a too-short number cannot brute-force a match', () =>
  assert.equal(contactMatches('7417', order), false));

/*
 * The token is HMAC-signed with AUTH_SECRET. A throwaway one is used when the
 * environment has none, so these always run — a security test that silently
 * skips is worse than no test, because the summary still says "passed".
 *
 * lib/orderAccess.ts imports 'server-only', hence --conditions=react-server in
 * the npm script: without it that import throws before any test runs.
 */
process.env.AUTH_SECRET ||= 'test-only-secret-at-least-thirty-two-chars';
console.log('\n=== order access tokens ===');

{
  const { createOrderAccessToken, verifyOrderAccessToken } = await import('../lib/orderAccess.ts');

  const token = createOrderAccessToken('MA-7QK2F')!;

  test('a freshly issued token verifies', () =>
    assert.equal(verifyOrderAccessToken('MA-7QK2F', token), true));

  test('a token does not work on another order', () =>
    assert.equal(verifyOrderAccessToken('MA-AAAAA', token), false));

  test('a tampered signature is rejected', () =>
    assert.equal(verifyOrderAccessToken('MA-7QK2F', token.slice(0, -1) + 'x'), false));

  test('a token with no signature is rejected', () =>
    assert.equal(verifyOrderAccessToken('MA-7QK2F', '9999999999'), false));

  test('an empty token is rejected', () =>
    assert.equal(verifyOrderAccessToken('MA-7QK2F', ''), false));

  test('an expired token is rejected', () => {
    const [, signature] = token.split('.');
    const past = Math.floor(Date.now() / 1000) - 60;
    assert.equal(verifyOrderAccessToken('MA-7QK2F', `${past}.${signature}`), false);
  });
}

console.log('\n=== what the customer chose ===');

{
  const { chosenOptions } = await import('../lib/orderOptions.ts');
  const lines = ['Build: 6mm CNC', 'Strap size: Kids', 'Leather colour: Oxblood', 'Engraving: "Champion 2027"'];

  test('size, leather and engraving are kept with the order', () =>
    assert.deepEqual(chosenOptions(lines, 'Build'), lines.slice(1)));

  test('the page cannot name a different build from the one paid for', () =>
    assert.deepEqual(chosenOptions(['build: 6mm CNC', 'Plate: 6mm CNC', 'Strap size: Adult'], 'Plate'), ['Strap size: Adult']));

  test('an unmatched build is kept, so the owner can still see it', () =>
    assert.deepEqual(chosenOptions(lines, null), lines));

  test('an engraving that mentions a build is kept', () =>
    assert.deepEqual(chosenOptions(['Engraving: "Build: me up"'], 'Build'), ['Engraving: "Build: me up"']));

  test('anything that is not a list of text is dropped', () => {
    assert.deepEqual(chosenOptions('Strap size: Kids', 'Build'), []);
    assert.deepEqual(chosenOptions(undefined, 'Build'), []);
    assert.deepEqual(chosenOptions([null, 7, { a: 1 }, '   ', 'Strap size: Mini'], 'Build'), ['Strap size: Mini']);
  });

  test('line breaks, long text and long lists are cut down', () => {
    assert.deepEqual(chosenOptions(['Strap size:\n\nKids'], 'Build'), ['Strap size: Kids']);
    assert.equal(chosenOptions(['x'.repeat(5000)], 'Build')[0]!.length, 160);
    assert.equal(chosenOptions(Array.from({ length: 500 }, (_, i) => `Line ${i}`), 'Build').length, 12);
  });
}

console.log('\n=== where the belt goes ===');

{
  const { addressHint, addressLines, missingInAddress, readAddress, EMPTY_ADDRESS } = await import('../lib/deliveryAddress.ts');
  const home = { name: 'Sam Lee', street: '12 High Street\nFlat 3', city: 'Leeds', region: '', postcode: 'LS1 4AB', country: 'UK' };

  test('a complete address is accepted', () => assert.equal(missingInAddress(home), null));

  test('the form asks for one missing thing at a time, top to bottom', () => {
    const order = (['name', 'country', 'street', 'city', 'postcode'] as const).map((_, i, all) =>
      missingInAddress({ ...EMPTY_ADDRESS, ...Object.fromEntries(all.slice(0, i).map((f) => [f, home[f]])) })?.field);
    assert.deepEqual(order, ['name', 'country', 'street', 'city', 'postcode']);
  });

  test('a country without postcodes is not asked for one', () =>
    assert.equal(missingInAddress({ ...home, country: 'United Arab Emirates', postcode: '' }), null));

  test('the address is written like a label', () =>
    assert.deepEqual(addressLines(home), ['Sam Lee', '12 High Street', 'Flat 3', 'Leeds, LS1 4AB', 'UK']));

  test('the customer page gets the town and country only', () => assert.equal(addressHint(home), 'Leeds, UK'));

  test('spaces, long text and odd values are cleaned, unknown fields are dropped', () => {
    const read = readAddress({ ...home, street: '  12   High Street \r\n\r\n  Flat 3 ', city: 'x'.repeat(900), region: 7, admin: true })!;
    assert.equal(read.street, '12 High Street\nFlat 3');
    assert.equal(read.city.length, 120);
    assert.equal(read.region, '');
    assert.equal('admin' in read, false);
  });

  test('no address at all is null, not an empty one', () => {
    for (const raw of [null, undefined, 'x', 3, [], {}, { name: 'Sam', country: 'UK' }]) assert.equal(readAddress(raw), null);
  });
}

console.log('\n=== what an order page shows ===');

{
  const { summaryView, detailView } = await import('../lib/orderView.ts');
  const row = {
    reference: 'MA-7QK2F', status: 'new', kind: 'cart', channel: 'paypal',
    items: [{ name: 'Test belt', quantity: 1, variantName: '6mm CNC', unitPrice: 470, total: 470, specLines: ['Strap size: Kids', 'Engraving: "Sam"'] }],
    subtotal: '470', currency: 'USD', customer_name: 'Sam', customer_email: 'sam@example.com', customer_phone: null,
    customer_note: 'For a birthday', tracking_carrier: null, tracking_number: null, payment_method: 'paypal',
    payment_verified: false, created_at: new Date(), updated_at: new Date(),
    shipping_address: { name: 'Sam Lee', street: '12 High Street', city: 'Leeds', region: '', postcode: 'LS1 4AB', country: 'UK' },
  };

  test('the customer sees their choices once the order is proved theirs', () =>
    assert.deepEqual(detailView(row).items[0]!.options, ['Strap size: Kids', 'Engraving: "Sam"']));

  test('a stranger with only the order number never sees the engraving', () => {
    const open = JSON.stringify(summaryView(row));
    for (const secret of ['Sam', 'Kids', '470', 'birthday', 'example.com', 'Leeds', 'High Street']) assert.equal(open.includes(secret), false, secret);
  });

  test('even the customer sees only the town and country of the address', () => {
    const view = detailView(row);
    assert.equal(view.deliverTo, 'Leeds, UK');
    assert.equal(/High Street|LS1/.test(JSON.stringify(view)), false);
  });

  test('a paid order without an address says so until it is shipped', () => {
    const bare = { ...row, shipping_address: null };
    assert.equal(detailView(bare).addressMissing, true);
    assert.equal(detailView({ ...bare, status: 'shipped' }).addressMissing, false);
    assert.equal(detailView({ ...bare, payment_method: null, channel: 'whatsapp' }).addressMissing, false);
    assert.equal(detailView(row).addressMissing, false);
  });

  test('an old order without choices still opens', () =>
    assert.deepEqual(detailView({ ...row, items: [{ name: 'Old belt', quantity: 2 }] }).items[0]!.options, []));
}

console.log(`\nALL ${passed} ORDER TESTS PASSED\n`);
