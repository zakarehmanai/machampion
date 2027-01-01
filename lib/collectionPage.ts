import 'server-only';
import { cache } from 'react';
import { buildPrices } from './builds';
import { collectionContent, type CollectionContent } from './collectionContent';
import { getProductsByCollection, getProductsByTier, getShopProducts } from './products';
import { ALL_BELTS_SLUG, getTierBySlug, LEAGUE_COLLECTIONS } from './tiers';
import { site } from './site';
import type { Product } from './types';

/** Two columns on a phone, three on a desktop: both fill evenly at 24. */
export const PER_PAGE = 24;

export interface CollectionData {
  slug: string;
  /** Short name for breadcrumbs. */
  name: string;
  content: CollectionContent;
  products: Product[];
  totalPages: number;
  /** False hides the page from search: nothing listed and nothing to say. */
  indexable: boolean;
}

/** Copy for a collection nobody has written a page for yet. */
function fallback(name: string, blurb: string): CollectionContent {
  return {
    heading: `${name} Championship Belts`,
    intro: `${blurb}. Every belt is made to order, so if the design you want is not here, we can make it from your artwork.`,
    sections: [],
    faqs: [],
    links: [
      { label: 'All championship belts', href: `/collections/${ALL_BELTS_SLUG}` },
      { label: 'Design your own belt', href: '/build' },
      { label: 'How custom orders work', href: '/custom' },
    ],
  };
}

async function shelf(slug: string): Promise<{ name: string; blurb: string; products: Product[] } | null> {
  if (slug === ALL_BELTS_SLUG) {
    return { name: 'All belts', blurb: '', products: await getShopProducts() };
  }
  // Tiers before sports: Boxing is both, and the tier is the page customers see.
  const tier = await getTierBySlug(slug);
  if (tier) return { name: tier.name, blurb: tier.blurb, products: await getProductsByTier(tier.id) };

  const league = LEAGUE_COLLECTIONS.find((l) => l.slug === slug);
  if (league) {
    return { name: league.name, blurb: league.blurb, products: await getProductsByCollection(league.id) };
  }
  return null;
}

/** Everything a collection page shows, shared by page 1, later pages and the sitemap. */
export const getCollection = cache(async (slug: string): Promise<CollectionData | null> => {
  const found = await shelf(slug);
  if (!found) return null;

  const shop = await getShopProducts();
  const content =
    collectionContent(slug, {
      count: found.products.length,
      total: shop.length,
      builds: buildPrices(shop),
    }) ?? fallback(found.name, found.blurb.replace(/\.$/, ''));

  return {
    slug,
    name: found.name,
    content,
    // Same order as the "Featured" sort in the browser, so page 2 follows on
    // from page 1 whichever one drew it.
    products: [...found.products].sort((a, b) => Number(b.featured) - Number(a.featured)),
    totalPages: Math.max(1, Math.ceil(found.products.length / PER_PAGE)),
    indexable: found.products.length > 0 || Boolean(content.madeToOrder),
  };
});

export const collectionPath = (slug: string, page = 1): string =>
  page > 1 ? `/collections/${slug}/page/${page}` : `/collections/${slug}`;

/** Used when a collection has no hand-written search description. */
export const fallbackDescription = (data: CollectionData): string =>
  `${data.content.heading} made to order by ${site.name}. Choose the plate thickness, strap size and leather colour, or send your own design.`;
