/**
 * Catalogue, search, builder and content tests.
 *
 * Run: npm run test:catalogue
 *
 * These cover what a customer notices when it breaks: a search that returns
 * everything or nothing, a specification table that prints "undefined", a
 * price taken from the wrong build, and links that lead nowhere.
 */

import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import matter from 'gray-matter';
import seed from '../data/products.json';
import { buildPrices, tidyBuildName, tidyVariantLabel } from '../lib/builds.ts';
import { BUILDS, DEFAULT_BUILD, describeBuild, guidePrice, parseBuild } from '../lib/builder.ts';
import { toCard } from '../lib/card.ts';
import { collectionContent } from '../lib/collectionContent.ts';
import { parseDate, parseQuantity } from '../lib/customOrder.ts';
import { EMPTY_FILTERS, applyFilters, applySort, filterGroups, paginate } from '../lib/filters.ts';
import { LEAGUE_COLLECTIONS } from '../lib/leagues.ts';
import { resolvePrice } from '../lib/pricing.ts';
import { SEARCH_SUGGESTIONS, searchProducts, toSearchable } from '../lib/search.ts';
import { PAGE_SEO, withBrand } from '../lib/seoMeta.ts';
import { cleanSpecs, specRows } from '../lib/specs.ts';
import { withThumbs } from '../lib/thumbs.ts';
import type { Product } from '../lib/types.ts';
import copy from './content/catalogue-copy.json';
import faqs from '../data/faqs.json';
import tiers from '../data/tiers.json';

let passed = 0;
function test(name: string, fn: () => void) {
  fn();
  passed++;
  console.log(`  PASS  ${name}`);
}

const products = seed.products as unknown as Product[];
const searchable = products.map(toSearchable);
const find = (query: string) => searchProducts(searchable, query).map((h) => h.product.slug);

console.log('\n=== search ===');

test('a word no belt mentions finds nothing', () => assert.deepEqual(find('xylophone'), []));
test('every word must match: "continental xylophone" finds nothing', () => assert.deepEqual(find('continental xylophone'), []));
test('the belt named in the query comes first', () =>
  assert.equal(find('continental crown')[0], 'continental-crown-championship-belt'));
test('a small typing mistake is forgiven', () => assert.ok(find('continantal').length > 0));
test('"belts" and "belt" are the same search', () => assert.deepEqual(find('silver belts'), find('silver belt')));
test('"championship belt" on its own shows the whole shop', () => assert.equal(find('championship belt').length, products.length));
test('a thickness is never treated as a typing mistake', () => assert.deepEqual(find('5mm'), []));
test('"6 mm" and "6mm" are the same search', () => assert.deepEqual(find('6 mm cnc'), find('6mm cnc')));
for (const suggestion of SEARCH_SUGGESTIONS) {
  test(`the suggestion "${suggestion}" finds belts`, () => assert.ok(find(suggestion).length > 0));
}

console.log('\n=== filters, sorting and pages ===');

const cards = products.map(toCard);
test('a card shows the price of the build the page opens on', () => {
  for (const p of products) assert.equal(toCard(p).price, resolvePrice(p).current);
});
test('a price filter agrees with the price printed on the card', () => {
  for (const c of applyFilters(cards, { ...EMPTY_FILTERS, price: ['300-450'] })) assert.ok(c.price >= 300 && c.price < 450);
});
test('every filter on offer returns at least one belt', () => {
  for (const g of filterGroups(cards)) {
    for (const o of g.options) assert.equal(applyFilters(cards, { ...EMPTY_FILTERS, [g.key]: [o.id] }).length, o.count);
  }
});
test('a filter group with one choice is not offered', () => {
  for (const g of filterGroups(cards)) assert.ok(g.options.length > 1);
});
test('sorting by price does not lose or repeat a belt', () => {
  const sorted = applySort(cards, 'price-asc');
  assert.equal(new Set(sorted.map((c) => c.slug)).size, cards.length);
  assert.ok(sorted.every((c, i) => i === 0 || sorted[i - 1]!.price <= c.price));
});
test('pages cover every belt once, and a page number out of range is pulled back in', () => {
  const all = [1, 2, 3].flatMap((n) => paginate(cards, n, 6).items);
  assert.equal(new Set(all.map((c) => c.slug)).size, cards.length);
  assert.equal(paginate(cards, 99, 6).page, 3);
  assert.equal(paginate([], 1, 6).totalPages, 1);
});

console.log('\n=== build names and prices ===');

test('the same build typed three ways reads the same', () => {
  for (const raw of ['4mm Sd', '4mm SD', ' 4 mm  standard ']) assert.equal(tidyBuildName(raw), '4mm Standard');
  assert.equal(tidyBuildName('10 mm cnc'), '10mm CNC');
  assert.equal(tidyBuildName('4mm cnc  stack'), '4mm CNC Stacked');
});
test('a product name typed into the build label is not shown', () => {
  assert.equal(tidyVariantLabel('6MM CNC 24K GOLD DUAL PLATED'), 'Build');
  assert.equal(tidyVariantLabel('Size'), 'Size');
  assert.equal(tidyVariantLabel(null), 'Build');
});
test('the price list shows the lowest and highest price of each build', () => {
  for (const b of buildPrices(products)) {
    const prices = products.flatMap((p) => (p.variants ?? []).filter((v) => tidyBuildName(v.name) === b.name).map((v) => v.salePrice));
    assert.deepEqual([b.min, b.max, b.belts], [Math.min(...prices), Math.max(...prices), prices.length]);
  }
});

console.log('\n=== specifications ===');

test('no table prints "undefined", "null" or a to-do note', () => {
  for (const p of products) for (const [label, value] of specRows(p)) assert.doesNotMatch(`${label} ${value}`, /undefined|null|NaN|TODO/);
});
test('a belt with no facts still gets a clean table', () => {
  const rows = specRows({ ...products[0]!, specs: {} });
  assert.ok(rows.length > 0 && rows.every(([, v]) => typeof v === 'string' && v !== ''));
  assert.ok(!rows.some(([label]) => label === 'Plates'));
});
test('blank, unknown and to-do specifications are dropped', () =>
  assert.deepEqual(cleanSpecs({ stones: ' None ', weight: 'TODO: confirm', size: '', plateCount: '5', evil: 'x' }), { stones: 'None', plateCount: 5 }));
test('a small photo is a file that exists', () => {
  for (const image of products.flatMap((p) => p.images).map(withThumbs)) {
    for (const src of [image.thumb, image.tiny]) assert.ok(src && existsSync(`public${src}`), `${image.src} -> ${src}`);
  }
});

console.log('\n=== belt builder ===');

test('a damaged or edited design falls back to real options', () => {
  const b = parseBuild({ silhouette: '../etc', plateCount: 400, build: null, leather: 'purple', engraving: 'x'.repeat(99) });
  assert.deepEqual({ ...b, engraving: '' }, DEFAULT_BUILD);
  assert.equal(b.engraving.length, 24);
  assert.deepEqual(parseBuild('nonsense'), DEFAULT_BUILD);
});
test('a design saved by the old builder still opens', () =>
  assert.equal(parseBuild({ plateMaterial: 'cnc', silhouette: 'winged' }).build, '4mm-cnc'));
test('the guide price is a shop price, never a sum', () => {
  const from = Object.fromEntries(buildPrices(products).map((b) => [b.name, b.min]));
  for (const b of BUILDS) assert.ok(guidePrice(b.id, { currency: 'USD', from }), b.name);
  assert.equal(guidePrice('6mm-cnc', { currency: 'USD', from: { '6mm CNC': 470 } }), 'from $470');
  assert.equal(guidePrice('unsure', { currency: 'USD', from: { '2mm Brass': 170, '6mm CNC': 470 } }), '$170 to $470');
  assert.equal(guidePrice('2mm-brass', { currency: 'USD', from: {} }), null);
});
test('the summary lists every choice', () => assert.ok(describeBuild(DEFAULT_BUILD).every(([, v]) => v !== '' && !/undefined/.test(v))));
test('a quantity is a whole number up to 500, and a date has to be a date', () => {
  assert.deepEqual([parseQuantity('3'), parseQuantity('0'), parseQuantity('9999'), parseQuantity('two')], [3, null, 500, null]);
  assert.equal(parseDate('not a date'), null);
});

console.log('\n=== product copy ===');

const unique = (list: string[]) => assert.equal(new Set(list.map((s) => s.toLowerCase())).size, list.length);
test('names, descriptions and photo texts never repeat', () => {
  unique(copy.map((c) => c.name));
  unique(copy.map((c) => c.shortDescription));
  unique(copy.map((c) => c.description));
  unique(copy.flatMap((c) => c.imageAlts));
});
test('no name is in capitals or carries a price', () => {
  for (const { name } of copy) {
    assert.notEqual(name, name.toUpperCase());
    assert.doesNotMatch(name, /\$/);
  }
});
test('nothing claims to be official, licensed or authentic', () => {
  for (const c of copy) {
    assert.doesNotMatch(`${c.name} ${c.shortDescription} ${c.description} ${Object.values(c.specs).join(' ')}`, /\b(officials?|officially|licen[sc]ed|authentic|authorised|authorized|endorsed|screen[- ]accurate)\b/i, c.slug);
  }
});
test('the main photo is one of the photos', () => {
  for (const c of copy) assert.ok(c.leadImage >= 1 && c.leadImage <= c.imageAlts.length, c.slug);
});

console.log('\n=== guides and links ===');

const guides = readdirSync('content/blog').map((file) => ({ slug: file.replace('.mdx', ''), ...matter(readFileSync(`content/blog/${file}`, 'utf8')) }));
const slugs = new Set(guides.map((g) => g.slug));

test('every guide has a title, a description, a cover and small cover', () => {
  for (const g of guides) {
    const title = withBrand(g.data.seoTitle ?? g.data.title);
    assert.ok(title.length <= 65, `${g.slug}: title is ${title.length} characters`);
    assert.ok(g.data.excerpt.length >= 90 && g.data.excerpt.length <= 160, `${g.slug}: description is ${g.data.excerpt.length}`);
    assert.ok(g.data.cover.alt.length > 20 && existsSync(`public${g.data.cover.src}`), g.slug);
    assert.ok(existsSync(`public/blog/sm/${g.slug}.webp`), g.slug);
  }
});
test('related guides exist and never point back to the same guide', () => {
  for (const g of guides) for (const r of g.data.related) assert.ok(slugs.has(r) && r !== g.slug, `${g.slug} -> ${r}`);
});

// Boxing is both a material tier and a sport, and both use the same page.
const shelves = [...new Set(['all-championship-belts', ...tiers.tiers.map((t) => t.slug), ...LEAGUE_COLLECTIONS.map((l) => l.slug)])];
const PAGES = ['/', '/about', '/blog', '/build', '/collections', '/contact', '/custom', '/faqs', '/pricing', '/reviews', '/search', '/track-order',
  '/policies/shipping', '/policies/refund', '/policies/privacy', '/policies/terms'];
const works = (href: string) => {
  const path = href.split(/[?#]/)[0]!;
  return PAGES.includes(path)
    || (path.startsWith('/blog/') && slugs.has(path.slice(6)))
    || (path.startsWith('/collections/') && shelves.includes(path.slice(13)))
    || (path.startsWith('/products/') && products.some((p) => p.slug === path.slice(10)));
};
const linksIn = (text: string) => [...text.matchAll(/\]\((\/[^)]*)\)/g)].map((m) => m[1]!);

test('every link in the guides leads somewhere', () => {
  for (const g of guides) for (const href of [...linksIn(g.content), ...g.data.shop.map((s: { href: string }) => s.href)]) assert.ok(works(href), `${g.slug} -> ${href}`);
});
test('every link in the FAQs leads somewhere', () => {
  for (const f of faqs.faqs) for (const href of linksIn(f.answer)) assert.ok(works(href), `${f.id} -> ${href}`);
});
test('every collection has its own text, and its links lead somewhere', () => {
  const intros: string[] = [];
  for (const slug of shelves) {
    const c = collectionContent(slug, { count: 5, total: 81, builds: buildPrices(products) });
    if (!c) continue;
    intros.push(c.intro);
    for (const href of [...linksIn(JSON.stringify(c)), ...c.links.map((l) => l.href)]) assert.ok(works(href), `${slug} -> ${href}`);
    assert.doesNotMatch(JSON.stringify(c), /undefined|NaN/, slug);
  }
  unique(intros);
  assert.ok(intros.length >= 10);
});
test('page titles and descriptions are the right length and never repeat', () => {
  const entries = Object.entries(PAGE_SEO);
  for (const [path, seo] of entries) {
    assert.ok(withBrand(seo.title).length <= 65, `${path}: title ${withBrand(seo.title).length}`);
    assert.ok(seo.description.length >= 70 && seo.description.length <= 165, `${path}: description ${seo.description.length}`);
  }
  unique(entries.map(([, s]) => s.title));
  unique(entries.map(([, s]) => s.description));
});

console.log(`\n${passed} passed, 0 failed\n`);
