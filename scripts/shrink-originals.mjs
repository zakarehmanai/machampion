/**
 * Re-encode oversized photos in public/products to at most 1600px.
 *
 *   node scripts/shrink-originals.mjs            dry run: lists what would change
 *   node scripts/shrink-originals.mjs --apply    rewrites the files
 *
 * Camera originals were committed at 4032px and around 2 MB each. Nothing on
 * the site shows a belt wider than 1600px, so the extra pixels only cost the
 * customer time. Photos already at or under 1600px are left exactly as they
 * are: re-encoding them would lose a little quality and save almost nothing.
 *
 * File names stay the same so every link keeps working. The two PNG photos
 * are the exception. A photo stored as PNG cannot be made small, so they
 * become JPG, and next.config.ts redirects the old addresses.
 *
 * Full-size originals stay in git history and in source-photos/.
 */

import { readFileSync, readdirSync, renameSync, rmSync, statSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const DIR = path.join(process.cwd(), 'public', 'products');
const MAX_EDGE = 1600;
const apply = process.argv.includes('--apply');

let before = 0;
let after = 0;
let count = 0;

for (const file of readdirSync(DIR).sort()) {
  if (!/\.(jpe?g|png)$/i.test(file)) continue;

  const full = path.join(DIR, file);
  const input = readFileSync(full);
  const meta = await sharp(input).metadata();
  const isPng = meta.format === 'png';
  if (!isPng && Math.max(meta.width, meta.height) <= MAX_EDGE) continue;

  if (isPng && meta.hasAlpha && !(await sharp(input).stats()).isOpaque) {
    console.log(`skip  ${file}: it has real transparency, which JPG cannot hold`);
    continue;
  }

  const output = await sharp(input)
    .rotate()
    .resize({ width: MAX_EDGE, height: MAX_EDGE, fit: 'inside', withoutEnlargement: true })
    .flatten({ background: '#ffffff' })
    .jpeg({ quality: 80, mozjpeg: true })
    .toBuffer();

  if (output.length >= input.length) continue;

  const target = isPng ? file.replace(/\.png$/i, '.jpg') : file;
  const size = statSync(full).size;
  before += size;
  after += output.length;
  count += 1;
  console.log(
    `${meta.width}x${meta.height} ${Math.round(size / 1024)} KB → ${Math.round(output.length / 1024)} KB  ${target}${isPng ? '  (was .png)' : ''}`
  );

  if (apply) {
    // Write beside the target first, so an interrupted run never leaves half a photo.
    const temp = path.join(DIR, `${target}.tmp`);
    writeFileSync(temp, output);
    renameSync(temp, path.join(DIR, target));
    if (isPng) rmSync(full);
  }
}

const mb = (n) => `${(n / 1048576).toFixed(1)} MB`;
console.log(`\n${count} photos: ${mb(before)} → ${mb(after)}${apply ? '' : '   (dry run, nothing written)'}`);
