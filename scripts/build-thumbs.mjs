/**
 * Small versions of every product photo.
 *
 *   node scripts/build-thumbs.mjs --catalogue <rows.json> [--cache <dir>] [--force]
 *   npm run thumbs                    (reads the live catalogue from the database)
 *
 * WHY: cards and gallery strips used to load the full-size photo to fill a
 * 300px or 88px box. One product page weighed 12-15 MB, which is slow on a
 * phone and would have used up the free Blob allowance (10 GB a month) at
 * roughly 750 page views. When that allowance runs out the store stops serving
 * photos until the month ends.
 *
 * Output, both served as static files so they cost no Blob transfer:
 *   public/products/sm/<photo name>.webp   640x480, for cards
 *   public/products/xs/<photo name>.webp   176x176, for gallery strips and lists
 *   data/thumbs.json                       which photos have them, with the size
 *                                          of the original: { name: [width, height] }
 *
 * Photos uploaded through the admin panel get their small version in the
 * browser (components/admin/ImageUploader.tsx), so this script is only needed
 * to rebuild the whole set.
 *
 * Originals are never touched here. See shrink-originals.mjs for that.
 */

import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const ROOT = process.cwd();
const SM_DIR = path.join(ROOT, 'public', 'products', 'sm');
const XS_DIR = path.join(ROOT, 'public', 'products', 'xs');
const MANIFEST = path.join(ROOT, 'data', 'thumbs.json');

const args = process.argv.slice(2);
const option = (name) => {
  const i = args.indexOf(name);
  return i >= 0 ? args[i + 1] : undefined;
};
const cataloguePath = option('--catalogue');
const cacheDir = option('--cache');
const force = args.includes('--force');

/** The photo's file name without folder, query or extension. Same rule as lib/thumbs.ts. */
const keyOf = (src) =>
  src
    .split(/[?#]/)[0]
    .split('/')
    .pop()
    .replace(/\.[a-z0-9]+$/i, '');

async function loadCatalogue() {
  if (cataloguePath) return JSON.parse(readFileSync(cataloguePath, 'utf8'));

  const url = process.env.DATABASE_URL;
  if (!url) {
    console.error('No --catalogue file and no DATABASE_URL. Nothing to do.');
    process.exit(1);
  }
  const { neon } = await import('@neondatabase/serverless');
  return neon(url)`SELECT slug, images FROM products ORDER BY sort_order ASC`;
}

async function readSource(src) {
  if (src.startsWith('/')) {
    const file = path.join(ROOT, 'public', src);
    // Two photos were converted from PNG to JPG. next.config.ts redirects the old addresses.
    return readFileSync(existsSync(file) ? file : file.replace(/\.png$/, '.jpg'));
  }
  if (cacheDir) {
    const cached = path.join(cacheDir, src.split('/').pop());
    if (existsSync(cached)) return readFileSync(cached);
  }
  const res = await fetch(src);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return Buffer.from(await res.arrayBuffer());
}

/*
 * Cropped to the shape of the box they fill (4:3 cards, square strips), which
 * is exactly what object-cover showed before, so nothing looks different. The
 * quality setting was chosen by eye on engraved gold plates: at this size 56
 * and 74 look the same, and most of the weight is grass in the background.
 */
const webp = (input, width, height, quality) =>
  sharp(input)
    .rotate()
    .resize({ width, height, fit: 'cover' })
    .webp({ quality, effort: 6 })
    .toBuffer();

const rows = await loadCatalogue();
const sources = [...new Set(rows.flatMap((r) => (r.images ?? []).map((i) => i.src)))].filter(Boolean);

mkdirSync(SM_DIR, { recursive: true });
mkdirSync(XS_DIR, { recursive: true });

/** Sizes from the last run, so photos already done are not downloaded again. */
const known = existsSync(MANIFEST) ? JSON.parse(readFileSync(MANIFEST, 'utf8')) : {};

const keys = new Map();
const sizes = {};
const failed = [];
let made = 0;
let smBytes = 0;
let xsBytes = 0;

async function build(src) {
  const key = keyOf(src);
  if (keys.has(key) && keys.get(key) !== src) {
    failed.push(`${src}: another photo already uses the name ${key}`);
    return;
  }
  keys.set(key, src);

  const sm = path.join(SM_DIR, `${key}.webp`);
  const xs = path.join(XS_DIR, `${key}.webp`);

  if (!force && existsSync(sm) && existsSync(xs) && Array.isArray(known[key])) {
    sizes[key] = known[key];
    smBytes += readFileSync(sm).length;
    xsBytes += readFileSync(xs).length;
    return;
  }

  try {
    const input = await readSource(src);
    const meta = await sharp(input).metadata();
    // A phone stores a portrait photo on its side with a note to turn it.
    sizes[key] = meta.orientation >= 5 ? [meta.height, meta.width] : [meta.width, meta.height];
    const [a, b] = await Promise.all([webp(input, 640, 480, 56), webp(input, 176, 176, 60)]);
    writeFileSync(sm, a);
    writeFileSync(xs, b);
    smBytes += a.length;
    xsBytes += b.length;
    made += 1;
  } catch (error) {
    keys.delete(key);
    failed.push(`${src}: ${error.message}`);
  }
}

// Six at a time: sharp is already multi-threaded, and this keeps memory flat.
const queue = [...sources];
await Promise.all(
  Array.from({ length: 6 }, async () => {
    for (let src = queue.shift(); src; src = queue.shift()) await build(src);
  })
);

/*
 * Files left over from photos that are no longer in the catalogue are removed,
 * so the folder cannot grow forever. Only this script writes to these folders.
 */
let removed = 0;
for (const dir of [SM_DIR, XS_DIR]) {
  for (const file of readdirSync(dir)) {
    if (!keys.has(file.replace(/\.webp$/, ''))) {
      rmSync(path.join(dir, file));
      removed += 1;
    }
  }
}

const list = [...keys.keys()].sort();
writeFileSync(MANIFEST, `{\n${list.map((k) => `${JSON.stringify(k)}:${JSON.stringify(sizes[k])}`).join(',\n')}\n}\n`);

const mb = (n) => `${(n / 1048576).toFixed(1)} MB`;
console.log(`${list.length} photos: ${made} made, ${removed} old files removed`);
console.log(`cards ${mb(smBytes)}, strips ${mb(xsBytes)}, list in data/thumbs.json`);
if (failed.length) {
  console.error(`\n${failed.length} failed:\n  ${failed.join('\n  ')}`);
  process.exit(1);
}
