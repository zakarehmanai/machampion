/**
 * Writes the reviewed product text into the database: names, descriptions,
 * specifications, photo descriptions and photo order.
 *
 *   npm run apply-copy                    dry run: lists every change
 *   npm run apply-copy -- --apply         saves the old text, then writes
 *   npm run apply-copy -- --undo backups/copy-before-<date>.json
 *
 * The text is in scripts/content/catalogue-copy.json. A field is replaced only
 * while it still holds what it held when that file was written (see
 * catalogue-baseline.json), so anything edited in the admin panel since then is
 * kept and listed. Running it twice changes nothing the second time.
 *
 * Never touched: prices, builds, stock, collections, visibility, addresses.
 *
 * Run it BEFORE deploying: the site keeps its copy of the catalogue for up to
 * an hour, and a new deployment reads the database again.
 */

import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { neon } from '@neondatabase/serverless';

interface Photo {
  src: string;
  alt: string;
  [key: string]: unknown;
}

interface Row {
  slug: string;
  name: string;
  short_description: string;
  description: string;
  specs: Record<string, unknown> | null;
  images: Photo[];
}

interface Copy {
  slug: string;
  name: string;
  shortDescription: string;
  description: string;
  specs: Record<string, unknown>;
  /** Which photo comes first, counting from 1 in the original order. */
  leadImage: number;
  /** One per photo, in the original order. */
  imageAlts: string[];
}

interface Snapshot {
  products: Row[];
  reviews: { id: number; status: string }[];
}

const args = process.argv.slice(2);
const apply = args.includes('--apply');
const undoFile = args.includes('--undo') ? args[args.indexOf('--undo') + 1] : null;

const url = process.env.DATABASE_URL;
if (!url) {
  console.error('DATABASE_URL is not set. Put it in .env.local.');
  process.exit(1);
}
const sql = neon(url);

const write = (row: Row) => sql`
  UPDATE products SET
    name = ${row.name},
    short_description = ${row.short_description},
    description = ${row.description},
    specs = ${JSON.stringify(row.specs ?? {})},
    images = ${JSON.stringify(row.images)},
    updated_at = NOW()
  WHERE slug = ${row.slug}
`;

async function undo(file: string): Promise<void> {
  const before = JSON.parse(readFileSync(file, 'utf8')) as Snapshot;
  for (const row of before.products) await write(row);
  for (const r of before.reviews) await sql`UPDATE reviews SET status = ${r.status}, updated_at = NOW() WHERE id = ${r.id}`;
  console.log(`Put back the old text of ${before.products.length} belts and ${before.reviews.length} review(s).`);
}

const content = (name: string) => JSON.parse(readFileSync(new URL(`./content/${name}`, import.meta.url), 'utf8'));
const copies = new Map((content('catalogue-copy.json') as Copy[]).map((c) => [c.slug, c]));
const baseline = content('catalogue-baseline.json').products as Record<string, Record<string, string>>;

/** Same text, same fingerprint, whatever order the database returns the keys in. */
function stable(value: unknown): string {
  if (value === undefined || value === null) return 'null';
  if (Array.isArray(value)) return `[${value.map(stable).join(',')}]`;
  if (typeof value === 'object') {
    const object = value as Record<string, unknown>;
    return `{${Object.keys(object).sort().map((k) => `${JSON.stringify(k)}:${stable(object[k])}`).join(',')}}`;
  }
  return JSON.stringify(value);
}
const fingerprint = (value: unknown) => createHash('sha256').update(stable(value)).digest('hex').slice(0, 16);

/** A few PNG photos in public/ were replaced by JPGs a tenth of the size. */
function currentFile(src: string): string {
  const jpg = src.replace(/\.png$/, '.jpg');
  return src.startsWith('/') && jpg !== src && !existsSync(`public${src}`) && existsSync(`public${jpg}`) ? jpg : src;
}

function newPhotos(row: Row, copy: Copy): Photo[] {
  const list = row.images.map((image, i) => ({ ...image, src: currentFile(image.src), alt: copy.imageAlts[i]! }));
  const [lead] = list.splice(copy.leadImage - 1, 1);
  return [lead!, ...list];
}

async function run(): Promise<void> {
  const rows = (await sql`
    SELECT slug, name, short_description, description, specs, images
    FROM products ORDER BY sort_order, created_at
  `) as unknown as Row[];

  const after: Row[] = [];
  const before: Row[] = [];
  const changes: [slug: string, field: string, from: string, to: string][] = [];
  const kept: string[] = [];

  for (const row of rows) {
    const copy = copies.get(row.slug);
    const was = baseline[row.slug];
    if (!copy || !was) {
      kept.push(`${row.slug}: added after the text was written`);
      continue;
    }

    const next: Row = { ...row };
    const replace = (field: string, now: unknown, wanted: unknown, set: () => void, show = (v: unknown) => String(v)) => {
      if (stable(now) === stable(wanted)) return;
      if (fingerprint(now) !== was[field]) {
        kept.push(`${row.slug}: ${field} was edited since, so it was left alone`);
        return;
      }
      changes.push([row.slug, field, show(now), show(wanted)]);
      set();
    };

    replace('name', row.name, copy.name, () => (next.name = copy.name));
    replace('shortDescription', row.short_description, copy.shortDescription, () => (next.short_description = copy.shortDescription));
    replace('description', row.description, copy.description, () => (next.description = copy.description));
    const specText = (v: unknown) => Object.entries(v as object).map(([k, x]) => `${k}: ${x}`).join('; ');
    replace('specs', row.specs ?? {}, copy.specs, () => (next.specs = copy.specs), specText);

    const describe = (list: Photo[]) => list.map((i) => [i.src, i.alt]);
    const done = stable(row.images.map((i) => i.alt).sort()) === stable([...copy.imageAlts].sort());
    if (!done) {
      if (fingerprint(describe(row.images)) !== was.photos || row.images.length !== copy.imageAlts.length) {
        kept.push(`${row.slug}: photos were edited since, so they were left alone`);
      } else {
        next.images = newPhotos(row, copy);
        changes.push([row.slug, 'photos', row.images.map((i) => i.alt).join(' | '), next.images.map((i) => i.alt).join(' | ')]);
      }
    }

    if (stable(next) !== stable(row)) {
      before.push(row);
      after.push(next);
    }
  }

  /* The keyboard-mash entry left from testing. It counted as a five-star review in Google's data. */
  const testReviews = (await sql`
    SELECT id, status FROM reviews
    WHERE id = 1 AND body = 'dfgdhjgkghjgkh' AND status = 'approved'
  `) as unknown as Snapshot['reviews'];

  const stamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
  mkdirSync('backups', { recursive: true });

  const count = (field: string) => changes.filter((c) => c[1] === field).length;
  console.log(`${rows.length} belts checked, ${after.length} would change:`);
  console.log(`  ${count('name')} names, ${count('shortDescription')} short descriptions, ${count('description')} descriptions,`);
  console.log(`  ${count('specs')} specification tables, ${count('photos')} sets of photo descriptions.`);
  console.log(`  ${testReviews.length} test review would be hidden.`);
  if (kept.length > 0) console.log(`\nLeft alone:\n${kept.map((k) => `  ${k}`).join('\n')}`);

  if (changes.length > 0) {
    const cell = (s: string) => `"${s.replace(/"/g, '""')}"`;
    const list = `backups/copy-changes-${stamp}.csv`;
    // The byte order mark makes Excel read the file as UTF-8.
    writeFileSync(list, '\uFEFF' + [['belt', 'field', 'now', 'new'], ...changes].map((r) => r.map(cell).join(',')).join('\n'));
    console.log(`\nEvery change, before and after (opens in Excel): ${list}`);
  }

  if (!apply) {
    console.log('\nDry run: nothing was written. Add --apply to write the changes.');
    return;
  }
  if (after.length === 0 && testReviews.length === 0) {
    console.log('\nNothing to write.');
    return;
  }

  const snapshot = `backups/copy-before-${stamp}.json`;
  writeFileSync(snapshot, JSON.stringify({ products: before, reviews: testReviews } satisfies Snapshot, null, 1));
  for (const row of after) await write(row);
  for (const r of testReviews) await sql`UPDATE reviews SET status = 'rejected', updated_at = NOW() WHERE id = ${r.id}`;
  console.log(`\nWrote ${after.length} belts. The old text is saved in ${snapshot}`);
  console.log(`To undo: npm run apply-copy -- --undo ${snapshot}`);
}

// Left to end on its own: process.exit() right after a request makes Node print an assertion error on Windows.
await (undoFile ? undo(undoFile) : run());
