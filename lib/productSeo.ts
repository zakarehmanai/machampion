/**
 * Search title, description and shelves for a product page.
 */

import type { Product } from './types';
import { collectionCounts } from './collectionCounts';
import { ALL_BELTS_SLUG, getMaterialTiers, LEAGUE_COLLECTIONS } from './tiers';
import { resolvePrice } from './pricing';
import { formatPrice, listText } from './format';
import { withBrand } from './seoMeta';
import { site } from './site';

/** Google cuts titles near 60 characters, so anything longer loses its tail. */
const MAX_TITLE = 65;
const MAX_DESCRIPTION = 158;

/** Shortens at a word boundary. Never ends on a comma or a joining word. */
export function clip(text: string, max: number): string {
  const clean = text.replace(/\s+/g, ' ').trim();
  if (clean.length <= max) return clean;
  const cut = clean.slice(0, max - 1);
  return `${cut
    .slice(0, Math.max(cut.lastIndexOf(' '), max * 0.6))
    .replace(/[\s,;:–-]+$/, '')
    .replace(/\s+(and|or|with|a|an|the|in|on|of|for|to)$/i, '')}…`;
}

/** The name alone, or with the brand when there is room. Trailing details go first. */
export function productTitle(product: Pick<Product, 'name'>): string {
  let name = product.name.replace(/\s+/g, ' ').trim();
  while (name.length > MAX_TITLE && name.includes(',')) name = name.slice(0, name.lastIndexOf(',')).trim();
  return withBrand(clip(name, MAX_TITLE));
}

/**
 * The summary, with price and delivery added when they fit. Those two lines
 * are what a shopper compares between search results.
 */
export function productDescription(product: Product): string {
  const summary = clip(product.shortDescription, MAX_DESCRIPTION);
  const price = resolvePrice(product);
  const extras = [
    `${formatPrice(price.current, price.currency)}, free shipping to ${listText(site.shipping.freeTo)}.`,
    `${formatPrice(price.current, price.currency)}, made to order.`,
  ];
  const sentence = /[.!?…]$/.test(summary) ? summary : `${summary}.`;
  const fits = extras.find((extra) => `${sentence} ${extra}`.length <= MAX_DESCRIPTION);
  return fits ? `${sentence} ${fits}` : sentence;
}

export interface Shelf {
  name: string;
  path: string;
}

/**
 * The collections a belt belongs to, sport first.
 *
 * Product pages linked to the collections index only, so the pages meant to
 * rank for "wrestling championship belts" or "24K gold championship belts"
 * had no links from the belts on them. Collections too small to be in the
 * menus are left out.
 */
export async function shelvesFor(product: Product): Promise<Shelf[]> {
  const counts = await collectionCounts();
  const stocked = (slug: string) => (counts.get(slug) ?? 0) > 0;

  const sports = LEAGUE_COLLECTIONS.filter(
    (l) => product.collections.includes(l.id) && stocked(l.slug)
  ).map((l) => ({ name: `${l.name} championship belts`, path: `/collections/${l.slug}` }));

  const tiers = (await getMaterialTiers())
    .filter((t) => (product.materialTier === t.id || product.collections.includes(t.id)) && stocked(t.slug))
    .map((t) => ({
      name: t.id === 'hd-cnc-premium' ? 'HD and CNC championship belts' : t.id === 'fully-custom' ? 'Custom title belt designs' : `${t.name} championship belts`,
      path: `/collections/${t.slug}`,
    }));

  const seen = new Set<string>();
  const all = [...sports, ...tiers].filter((s) => !seen.has(s.path) && seen.add(s.path));
  return all.length > 0 ? all : [{ name: 'All championship belts', path: `/collections/${ALL_BELTS_SLUG}` }];
}
