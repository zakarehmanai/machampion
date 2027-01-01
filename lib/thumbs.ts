/**
 * Small versions of product photos.
 *
 * Every photo in the catalogue has two small copies in public/products, made
 * by scripts/build-thumbs.mjs: 640x480 for cards and 176x176 for gallery
 * strips. data/thumbs.json lists which photos have them, and how big the
 * original is, which most catalogue rows do not say.
 *
 * They are looked up by file name rather than stored on the product, because
 * the admin panel rewrites a product's image list every time it is saved and
 * a stored address would be lost. They are static files for a second reason:
 * photos served from Blob storage count against a 10 GB monthly allowance, and
 * cards used to spend most of it.
 *
 * A photo uploaded later through the admin panel carries its own small copy
 * (`thumb`), and anything without one falls back to the full-size photo, so a
 * missing entry can only ever make a page heavier, never break a picture.
 */

import sizes from '@/data/thumbs.json';
import type { ProductImage } from './types';

const SIZES = sizes as unknown as Record<string, [width: number, height: number] | undefined>;

/** File name without folder, query or extension. Same rule as the script. */
function photoKey(src: string): string {
  return (
    src
      .split(/[?#]/)[0]!
      .split('/')
      .pop() ?? ''
  ).replace(/\.[a-z0-9]+$/i, '');
}

/** Folder the script writes to. Used to avoid saving a generated path back to the database. */
export const GENERATED_THUMB = /^\/products\/(sm|xs)\//;

export function withThumbs(image: ProductImage): ProductImage {
  const key = photoKey(image.src);
  const size = SIZES[key];
  if (size) {
    return {
      width: size[0],
      height: size[1],
      ...image,
      thumb: `/products/sm/${key}.webp`,
      tiny: `/products/xs/${key}.webp`,
    };
  }
  return image.thumb ? { ...image, tiny: image.tiny ?? image.thumb } : image;
}
