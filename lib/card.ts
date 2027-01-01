/**
 * The few fields a product card, a filter or a search needs.
 *
 * Grids run in the browser, so whatever they receive is copied into the page's
 * HTML. They used to receive whole products: every photo, description and
 * build of all 81 belts. That made each product page about 460 KB of HTML
 * before a single picture loaded, to support a "recently viewed" row that most
 * visitors never saw. A card is about 0.4 KB.
 */

import type { CategoryId, MaterialTierId, Product } from './types';
import { getVariants, priceRange, resolvePrice } from './pricing';

export interface CardProduct {
  id: string;
  slug: string;
  name: string;
  image: string | null;
  alt: string;
  blur?: string;
  /** Second photo, shown when a mouse rests on the card. */
  hover?: string;
  /** Price of the build the photos show, which is the build the page opens on. */
  price: number;
  original: number | null;
  discountPercent: number | null;
  currency: string;
  /** Cheapest build, when builds differ in price. */
  from: number | null;
  builds: number;
  /** Plate thicknesses on offer, in millimetres. */
  mm: number[];
  inStock: boolean;
  featured: boolean;
  tier: MaterialTierId;
  category: CategoryId;
  collections: string[];
}

/** "6mm CNC" gives 6. Null for a build named without a thickness. */
export function thicknessOf(buildName: string): number | null {
  const match = /(\d+(?:\.\d+)?)\s*mm/i.exec(buildName);
  return match ? Number(match[1]) : null;
}

/** Distinct plate thicknesses across a product's builds, thinnest first. */
export function thicknesses(product: Pick<Product, 'variants'>): number[] {
  const found = (product.variants ?? [])
    .map((v) => thicknessOf(v.name))
    .filter((mm): mm is number => mm !== null);
  return [...new Set(found)].sort((a, b) => a - b);
}

export function toCard(product: Product): CardProduct {
  const [first, second] = product.images;
  const price = resolvePrice(product);
  const range = priceRange(product);

  return {
    id: product.id,
    slug: product.slug,
    name: product.name,
    image: first ? (first.thumb ?? first.src) : null,
    alt: first?.alt ?? product.name,
    ...(first?.blurDataURL && { blur: first.blurDataURL }),
    ...(second && { hover: second.thumb ?? second.src }),
    price: price.current,
    original: price.original,
    discountPercent: price.discountPercent,
    currency: price.currency,
    from: range ? range.min : null,
    builds: getVariants(product).length,
    mm: thicknesses(product),
    inStock: product.inStock,
    featured: product.featured,
    tier: product.materialTier,
    category: product.category,
    collections: product.collections,
  };
}
