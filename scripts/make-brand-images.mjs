/**
 * Makes the fixed brand images in public/:
 *
 *   public/logo.png                              the plate mark, for search engines
 *   public/hero/gold-eagle-championship-belt.*   the photo at the top of the home page,
 *                                                and a 720px copy for phones
 *   public/share-card.jpg                        the picture shown when a link is shared
 *
 *   node scripts/make-brand-images.mjs [path-to-hero-photo]
 *
 * Only needed again if the mark or the hero photo changes. The finished files
 * are committed, so the site never runs this.
 *
 * The hero is one of our own belts, cropped to cut out the rubble beside it and
 * nothing else. It was picked because no promotion's name or logo is visible on
 * it: the first thing on the site should not be somebody else's trademark.
 */

import { mkdirSync, readFileSync } from 'node:fs';
import sharp from 'sharp';

/*
 * Same outline as components/layout/Logo.tsx. The letters are drawn as shapes
 * because a font that is missing on the machine running this would silently
 * change the logo.
 */
const MARK = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" width="512" height="512">
  <defs>
    <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#5e430f"/><stop offset="32%" stop-color="#8a6420"/>
      <stop offset="52%" stop-color="#b98f3c"/><stop offset="72%" stop-color="#8a6420"/>
      <stop offset="100%" stop-color="#5e430f"/>
    </linearGradient>
  </defs>
  <path fill="url(#g)" d="M24 2.5c5.2 0 9.1 1.4 12.4 2.6 2.6 1 5 1.3 7.1 1.1.6 2.4.9 5 .9 7.7 0 12.6-7.4 24.1-20.4 31.6a1 1 0 0 1-1 0C10 38 2.6 26.5 2.6 13.9c0-2.7.3-5.3.9-7.7 2.1.2 4.5-.1 7.1-1.1C13.9 3.9 18.8 2.5 24 2.5Z"/>
  <path fill="#5e141c" d="M24 6.6c4.4 0 7.8 1.2 10.7 2.2 2 .8 3.9 1.1 5.6 1.1.4 1.8.6 3.7.6 5.6 0 10.6-6.2 20.3-16.9 26.7-10.7-6.4-16.9-16.1-16.9-26.7 0-1.9.2-3.8.6-5.6 1.7 0 3.6-.3 5.6-1.1C16.2 7.8 19.6 6.6 24 6.6Z"/>
  <path fill="none" stroke="#e3c987" stroke-width="0.9" opacity="0.8" d="M24 9.4c3.9 0 6.9 1.1 9.5 2 1.5.5 3 .8 4.3.9.3 1.4.4 2.9.4 4.4 0 9.2-5.3 17.6-14.2 23.3C15.1 34.3 9.8 25.9 9.8 16.7c0-1.5.1-3 .4-4.4 1.3-.1 2.8-.4 4.3-.9 2.6-.9 5.6-2 9.5-2Z"/>
  <g fill="#e3c987" fill-rule="evenodd">
    <path d="M15.3 25V14h3.2l1.15 6 1.15-6H24v11h-2.15v-7.3L20.5 25h-1.7l-1.35-7.3V25Z"/>
    <path d="M24.9 25l2.35-11h3l2.35 11h-2.3l-.42-2.25h-2.26L27.2 25Zm3.05-4.1h1.6l-.8-4.25Z"/>
  </g>
  <rect x="17" y="28.5" width="14" height="1.6" rx="0.8" fill="#e3c987" opacity="0.75"/>
</svg>`;

await sharp(Buffer.from(MARK), { density: 600 }).resize(512, 512).png({ compressionLevel: 9 }).toFile('public/logo.png');
console.log('public/logo.png');

const photo = process.argv[2];
if (photo) {
  mkdirSync('public/hero', { recursive: true });
  // Fractions of the original 1280 x 960 photo.
  const { data, info } = await sharp(photo).rotate().toBuffer({ resolveWithObject: true });
  const crop = sharp(data).extract({
    left: Math.round(info.width * 0.145),
    top: Math.round(info.height * 0.24),
    width: Math.round(info.width * 0.72),
    height: Math.round(info.height * 0.6),
  });
  const webp = await crop.clone().webp({ quality: 76, effort: 6 }).toFile('public/hero/gold-eagle-championship-belt.webp');
  const small = await crop.clone().resize(720).webp({ quality: 76, effort: 6 }).toFile('public/hero/gold-eagle-championship-belt-720.webp');
  // Share cards are drawn by a renderer that cannot read WebP.
  const jpg = await crop.clone().jpeg({ quality: 80, mozjpeg: true }).toFile('public/hero/gold-eagle-championship-belt.jpg');
  console.log(`hero ${webp.width}x${webp.height}: webp ${Math.round(webp.size / 1024)} KB, phone ${Math.round(small.size / 1024)} KB, jpg ${Math.round(jpg.size / 1024)} KB`);
}

/*
 * The card shown when a link to the shop is shared. A finished JPG and not a
 * page that draws it: drawn on request it comes out as a 1.2 MB PNG, and
 * WhatsApp shows no picture at all when the file is that big.
 */
const { ImageResponse } = await import('next/og.js');
const h = (type, style, children, props) => ({ type, props: { style, children, ...props } });
const hero = readFileSync('public/hero/gold-eagle-championship-belt.jpg').toString('base64');
const card = new ImageResponse(
  h('div', { width: '100%', height: '100%', display: 'flex', fontFamily: 'sans-serif' }, [
    h('img', { position: 'absolute', top: 0, left: 0, objectFit: 'cover' }, undefined, {
      src: `data:image/jpeg;base64,${hero}`,
      width: 1200,
      height: 630,
    }),
    h(
      'div',
      {
        position: 'absolute',
        left: 0,
        bottom: 0,
        width: '100%',
        display: 'flex',
        flexDirection: 'column',
        padding: '150px 56px 44px',
        backgroundImage: 'linear-gradient(to top, rgba(8,6,4,0.94) 35%, rgba(8,6,4,0))',
      },
      [
        h('div', { fontSize: 62, color: '#f2d98b', letterSpacing: -1 }, 'MA Wrestling Belts'),
        h('div', { marginTop: 6, fontSize: 31, color: '#ece5d8' }, 'Custom and replica championship belts'),
      ]
    ),
  ]),
  { width: 1200, height: 630 }
);
const share = await sharp(Buffer.from(await card.arrayBuffer()))
  .jpeg({ quality: 78, mozjpeg: true })
  .toFile('public/share-card.jpg');
console.log(`share card ${share.width}x${share.height}: ${Math.round(share.size / 1024)} KB`);
