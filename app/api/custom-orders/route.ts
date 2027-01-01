import { NextResponse } from 'next/server';
import { createHash, randomBytes } from 'node:crypto';
import { db } from '@/lib/db';
import { ensureOrdersTable } from '@/lib/db-schema';
import { describeBuild, parseBuild } from '@/lib/builder';
import { CUSTOM_ORDER_GROUPS, describeSelection, parseDate, parseQuantity } from '@/lib/customOrder';
import { DesignError, checkDesign } from '@/lib/designUpload';
import { sendEmail } from '@/lib/email';
import { createOrderAccessToken } from '@/lib/orderAccess';
import { getSessionUser } from '@/lib/session';
import { site } from '@/lib/site';
import { linkPlacedOrderToSupport } from '@/lib/support/orders';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const RATE_WINDOW_HOURS = 1;
const RATE_MAX = 6;

/** Excludes I, O, 0 and 1 so it survives being read aloud over WhatsApp. */
function makeReference(): string {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let out = '';
  for (const byte of randomBytes(5)) out += alphabet[byte % alphabet.length];
  return `MA-${out}`;
}

function submitterKey(request: Request): string {
  const ip =
    request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ??
    request.headers.get('x-real-ip') ??
    'unknown';
  const ua = request.headers.get('user-agent') ?? '';
  return createHash('sha256').update(`${ip}|${ua}`).digest('hex').slice(0, 32);
}

const text = (v: FormDataEntryValue | null, max: number): string =>
  typeof v === 'string' ? v.trim().slice(0, max) : '';

const refuse = (error: string, status = 400) => NextResponse.json({ error }, { status });

/**
 * The design as label and value rows. The Belt Builder sends its whole state;
 * the upload form sends one field per question. Either way every value is
 * matched against our own lists, because a browser can send anything.
 */
function readSpec(form: FormData): { source: string; rows: [string, string][] } {
  const sent = text(form.get('build'), 4000);
  if (sent) {
    let design: unknown = null;
    try {
      design = JSON.parse(sent);
    } catch {
      /* unreadable: parseBuild falls back to the defaults */
    }
    return { source: 'belt-builder', rows: describeBuild(parseBuild(design)) };
  }
  const selection = Object.fromEntries(CUSTOM_ORDER_GROUPS.map((g) => [g.id, text(form.get(g.id), 80)]));
  return { source: 'custom-order-form', rows: describeSelection(selection) };
}

/**
 * Custom belt request, from the Belt Builder or the upload form.
 *
 * This is a QUOTE REQUEST, not a sale. No price is calculated and no money is
 * taken: a one-off build cannot be priced from a form, and quoting a number
 * here that we later revise is worse for the customer than quoting nothing.
 * It lands in the admin panel as a "Custom build" for a human to price.
 */
export async function POST(request: Request) {
  const sql = db();
  if (!sql) return refuse('We cannot take the form right now. Please message us on WhatsApp instead.', 503);

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return refuse('Invalid request.');
  }

  const name = text(form.get('name'), 120);
  const email = text(form.get('email'), 160);
  const phone = text(form.get('phone'), 60);
  const budget = text(form.get('budget'), 60);
  const instructions = text(form.get('instructions'), 4000);

  if (!name) return refuse('Please tell us your name.');
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return refuse('Enter a valid email address.');

  const { source, rows } = readSpec(form);
  const quantity = parseQuantity(text(form.get('quantity'), 10));
  const neededBy = parseDate(text(form.get('neededBy'), 10));
  const country = text(form.get('country'), 80);
  if (quantity) rows.push(['How many', String(quantity)]);
  if (neededBy) rows.push(['Needed by', neededBy]);
  if (country) rows.push(['Deliver to', country]);

  try {
    await ensureOrdersTable(sql);

    const key = submitterKey(request);
    const recent = (await sql`
      SELECT COUNT(*)::int AS n FROM orders
      WHERE submitter_key = ${key}
        AND created_at > NOW() - make_interval(hours => ${RATE_WINDOW_HOURS})
    `) as unknown as { n: number }[];

    if ((recent[0]?.n ?? 0) >= RATE_MAX) {
      return refuse('You have sent several requests already. Please message us on WhatsApp.', 429);
    }

    /*
     * A file we cannot use is refused, so the customer can pick another. If
     * storage itself is down the request still goes through: losing the
     * attachment is worth far less than losing the enquiry, and the page then
     * asks them to send the file on WhatsApp.
     */
    const file = form.get('design');
    const attached = file instanceof File && file.size > 0;
    let designUrl: string | null = null;
    if (attached) {
      const store = await checkDesign(file);
      designUrl = await store().catch((error) => {
        console.error('[api/custom-orders] artwork not stored:', String(error).slice(0, 200));
        return null;
      });
    }

    const user = await getSessionUser();
    const reference = makeReference();

    await sql`
      INSERT INTO orders (
        reference, kind, channel, status,
        customer_name, customer_email, customer_phone, customer_note,
        items, build_spec, subtotal, currency, design_url, submitter_key
      ) VALUES (
        ${reference}, 'build', 'form', 'new',
        ${name}, ${email || user?.email || null}, ${phone || null}, ${instructions || null},
        '[]'::jsonb,
        ${JSON.stringify({ describedAs: rows, budget: budget || null, source })},
        0, 'USD', ${designUrl}, ${key}
      )
    `;
    await linkPlacedOrderToSupport(reference);

    /*
     * Unlike a WhatsApp message, nothing buzzes on anyone's phone when this
     * arrives. Sends only if email is set up, and never fails the request.
     */
    if (site.email) {
      await sendEmail({
        to: site.email,
        subject: `Custom belt request ${reference}`,
        text: [
          `${name} (${email}${phone ? `, ${phone}` : ''}) asked for a price.`,
          ...rows.map(([label, value]) => `${label}: ${value}`),
          ...(budget ? [`Budget: ${budget}`] : []),
          ...(instructions ? [instructions] : []),
          `Reply to ${email}. The full request and any artwork are in the admin panel: ${site.url}/admin/orders`,
        ].join('\n\n'),
      });
    }

    return NextResponse.json(
      {
        ok: true,
        reference,
        token: createOrderAccessToken(reference),
        artworkSaved: !attached || designUrl !== null,
      },
      { status: 201 }
    );
  } catch (error) {
    if (error instanceof DesignError) return refuse(error.message);
    console.error('[api/custom-orders] failed:', error);
    return refuse('Something went wrong. Please message us on WhatsApp so nothing is lost.', 500);
  }
}
