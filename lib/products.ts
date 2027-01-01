/**
 * DATA ACCESS BOUNDARY
 * ────────────────────
 * Every product read in the app goes through this module. Components never
 * import `data/products.json` directly.
 *
 * All functions are async even though the current source is a local file. That
 * is deliberate: when this is swapped for the Shopify Storefront API or Sanity,
 * only the bodies below change — no call site, no component, no page.
 *
 * To swap the source:
 *   1. Replace `loadProducts()` with your fetch/query.
 *   2. Map the response onto the `Product` type in `lib/types.ts`.
 *   3. Leave every exported function signature exactly as it is.
 */

import { cache } from 'react';
import { unstable_cache } from 'next/cache';
import raw from '@/data/products.json';
import { db } from './db';
import { PRODUCTS_CACHE_TAG } from './cacheTags';
import { singleFlight } from './singleFlight';
import { withThumbs } from './thumbs';
import { tidyBuildName, tidyVariantLabel } from './builds';
import type { Product, ProductVariant, ProductImage, ProductSpecs } from './types';

/** Shape of a `products` row, before mapping onto the domain type. */
interface ProductRow {
  slug: string;
  name: string;
  category: string;
  collections: string[];
  material_tier: string;
  price: string | number;
  original_price: string | number | null;
  sale_price: string | number | null;
  currency: string;
  in_stock: boolean;
  featured: boolean;
  shop_visible: boolean;
  custom_gallery: boolean;
  short_description: string;
  description: string;
  variant_label: string | null;
  specs: ProductSpecs;
  variants: ProductVariant[];
  images: ProductImage[];
  updated_at: string | Date | null;
}

/** NUMERIC comes back from Postgres as a string to preserve exactness. */
const num = (value: string | number | null): number | null =>
  value === null ? null : typeof value === 'number' ? value : Number(value);

function rowToProduct(row: ProductRow): Product {
  return {
    id: row.slug,
    slug: row.slug,
    name: row.name,
    category: row.category,
    collections: row.collections ?? [],
    materialTier: row.material_tier,
    price: num(row.price) ?? 0,
    originalPrice: num(row.original_price),
    salePrice: num(row.sale_price),
    currency: row.currency,
    inStock: row.in_stock,
    featured: row.featured,
    rating: null,
    reviewCount: 0,
    shortDescription: row.short_description,
    description: row.description,
    variantLabel: row.variant_label ?? undefined,
    specs: row.specs ?? {},
    variants: row.variants ?? [],
    images: row.images ?? [],
    visibility: {
      shop: row.shop_visible,
      customGallery: row.custom_gallery,
      reason: '',
    },
    updatedAt: row.updated_at ? new Date(row.updated_at).toISOString() : undefined,
  } as Product;
}

/** The table exists but holds no rows: "not seeded yet", which is not a failure. */
class CatalogueNotSeeded extends Error {}

/**
 * The query itself, shared between concurrent cache misses (see
 * lib/singleFlight.ts) so a burst of regenerations downloads the catalogue
 * once instead of once per page.
 */
const queryCatalogue = singleFlight(async (): Promise<ProductRow[]> => {
  const sql = db();
  if (!sql) throw new CatalogueNotSeeded('no database configured');

  const rows = (await sql`
    SELECT slug, name, category, collections, material_tier,
           price, original_price, sale_price, currency,
           in_stock, featured, shop_visible, custom_gallery,
           short_description, description,
           variant_label, specs, variants, images, updated_at
    FROM products
    ORDER BY sort_order ASC, created_at DESC
  `) as unknown as ProductRow[];

  // One line per REAL database read. If a build ever logs this more than once,
  // caching has stopped working and the data-transfer bill is coming back.
  if (rows.length > 0) console.info(`[products] read ${rows.length} products from the database`);
  return rows;
});

/**
 * The catalogue, read from Postgres and cached ACROSS requests.
 *
 * This is the important one. The whole catalogue is roughly 0.4 MB (every image
 * carries a base64 blur placeholder), and before this cache existed every page
 * render downloaded all of it: each of ~100 pages at build time, each ISR
 * refresh every five minutes, each crawler hit, each order and review POST.
 * That is how a small shop used up its database provider's monthly
 * data-transfer allowance, at which point the provider answered every query
 * with HTTP 402 and the storefront silently fell back to the 17-belt JSON seed.
 *
 * Now it is one query per hour at most, plus one whenever an admin saves.
 * revalidateCatalogue() clears the tag, so edits still appear immediately.
 *
 * It THROWS on failure instead of returning the fallback, on purpose:
 * unstable_cache stores only what a function returns. Returning the JSON seed
 * from here would cache "17 belts" for an hour after a single blip.
 *
 * Bump the key if the shape of `Product` ever changes, so old cached entries
 * are not read back as the new type.
 */
const readProductsFromDb = unstable_cache(
  async (): Promise<Product[]> => {
    const rows = await queryCatalogue();

    // An empty table means "not seeded yet", not "no products".
    if (rows.length === 0) throw new CatalogueNotSeeded('products table is empty');

    return rows.map(rowToProduct);
  },
  ['catalogue-v2'],
  { tags: [PRODUCTS_CACHE_TAG], revalidate: 3600 }
);

/**
 * Single point of ingestion.
 *
 * Reads the database when one is configured, and falls back to the JSON seed
 * otherwise — so local development, preview builds and any deploy without
 * DATABASE_URL still render the full catalogue instead of an empty shop. The
 * same fallback covers an unreachable database, so a provider outage degrades
 * the shop instead of taking it down.
 *
 * Wrapped in React's `cache` so a page rendering a grid, a breadcrumb and
 * structured data reads once per request. The layer above adds the
 * cross-request cache; this one only dedupes within a single render.
 */
const loadProducts = cache(async (): Promise<Product[]> => {
  /*
   * Small photo addresses are attached here rather than inside the cached read
   * above, because the cache outlives a deployment. Attached there, a deploy
   * that adds small photos would keep serving the heavy ones for an hour.
   */
  return (await readCatalogue()).map(tidied);
});

/** With small photo addresses and consistent build names. */
function tidied(p: Product): Product {
  return {
    ...p,
    images: p.images.map(withThumbs),
    variantLabel: tidyVariantLabel(p.variantLabel),
    variants: (p.variants ?? []).map((v) => ({ ...v, name: tidyBuildName(v.name) })),
  };
}

async function readCatalogue(): Promise<Product[]> {
  if (db()) {
    try {
      return await readProductsFromDb();
    } catch (error) {
      // An empty table is expected before the first seed, so it stays quiet.
      if (!(error instanceof CatalogueNotSeeded)) {
        console.error('[products] database read failed, using JSON seed:', error);
      }
    }
  }

  return raw.products as unknown as Product[];
}

/**
 * Every product, including ones hidden from the shop.
 * Use only for admin/diagnostic paths — never to build a public grid.
 */
export async function getAllProducts(): Promise<Product[]> {
  return loadProducts();
}

/**
 * One belt exactly as the database holds it now, for the edit form.
 *
 * Not from the cache, which can be an hour old, and not from the JSON copy
 * that stands in when the database is down. The form sends every field back
 * when it is saved, so opening it on old data and pressing Save would undo
 * whatever had changed since.
 *
 * Throws when the database cannot be read.
 */
export async function getProductToEdit(slug: string): Promise<Product | null> {
  const sql = db();
  if (sql) {
    const [row] = (await sql`
      SELECT slug, name, category, collections, material_tier,
             price, original_price, sale_price, currency,
             in_stock, featured, shop_visible, custom_gallery,
             short_description, description,
             variant_label, specs, variants, images, updated_at
      FROM products
      WHERE slug = ${slug}
    `) as unknown as ProductRow[];
    if (row) return tidied(rowToProduct(row));
  }
  // No database, or a table that has not been filled yet.
  return (await getAllProducts()).find((p) => p.slug === slug) ?? null;
}

/**
 * The only safe source for public shop surfaces: collections, search,
 * sitemap, product routes.
 */
export async function getShopProducts(): Promise<Product[]> {
  const all = await loadProducts();
  return all.filter((p) => p.visibility.shop);
}

/**
 * Products for the homepage rail.
 *
 * Anything flagged `featured` leads, then everything else follows. Filtering
 * on the flag alone meant the homepage showed only the three products someone
 * had remembered to tick, while eleven others sat invisible — a curation field
 * should reorder the shelf, not empty it.
 *
 * Omit `limit` to return the whole catalogue.
 */
export async function getFeaturedProducts(limit?: number): Promise<Product[]> {
  const shop = await getShopProducts();
  const ordered = [
    ...shop.filter((p) => p.featured),
    ...shop.filter((p) => !p.featured),
  ];
  return typeof limit === 'number' ? ordered.slice(0, limit) : ordered;
}

/** Resolves only shop-visible products, so hidden slugs 404 rather than leak. */
export async function getProductBySlug(slug: string): Promise<Product | null> {
  const shop = await getShopProducts();
  return shop.find((p) => p.slug === slug) ?? null;
}

export async function getProductsByCollection(collection: string): Promise<Product[]> {
  const shop = await getShopProducts();
  return shop.filter((p) => p.collections.includes(collection));
}

/**
 * Products for a material tier page.
 *
 * Matches the product's own tier OR a tier tagged in its `collections`. A belt
 * belongs to exactly one tier for pricing, but it can legitimately belong on
 * more than one tier's shelf: our CNC belts are also genuinely 24k gold
 * plated, and a shopper browsing "24K Gold" expects to see them. Without this,
 * that collection rendered empty while three gold-plated belts sat in the
 * catalogue.
 */
export async function getProductsByTier(tier: string): Promise<Product[]> {
  const shop = await getShopProducts();
  return shop.filter((p) => p.materialTier === tier || p.collections.includes(tier));
}

/** Words that identify a design, from its name and address. */
const designWords = (p: Product): Set<string> =>
  new Set(`${p.name} ${p.slug}`.toLowerCase().split(/[^a-z0-9]+/).filter((w) => w.length > 2));

/**
 * Related belts: the most similar designs, then the next belts in the
 * catalogue.
 *
 * This used to return the first four belts of the same material, so a handful
 * of belts were recommended on every page and 44 of 81 had a single link
 * pointing at them from the whole site. Customers and search engines rarely
 * reach a page like that.
 *
 * Two rules fix it. Similarity compares the words in the names, weighted so
 * that a rare word ("winged", "spinner") counts and a word on every belt
 * ("gold", "belt") does not. The remaining places go to the belts that follow
 * this one in the catalogue, wrapping at the end, which guarantees that every
 * belt is recommended somewhere.
 */
export async function getRelatedProducts(product: Product, limit = 4): Promise<Product[]> {
  const shop = await getShopProducts();
  const index = shop.findIndex((p) => p.id === product.id);
  const others = shop.filter((p) => p.id !== product.id);
  if (others.length <= limit) return others;

  const wordsOf = new Map(shop.map((p) => [p.id, designWords(p)]));
  const seenIn = new Map<string, number>();
  for (const set of wordsOf.values()) for (const w of set) seenIn.set(w, (seenIn.get(w) ?? 0) + 1);

  const mine = wordsOf.get(product.id) ?? designWords(product);
  const similarity = (p: Product): number => {
    let score = p.materialTier === product.materialTier ? 0.5 : 0;
    if (p.category === product.category) score += 0.25;
    for (const w of wordsOf.get(p.id)!) {
      if (mine.has(w)) score += Math.log(shop.length / seenIn.get(w)!);
    }
    return score;
  };

  const picks = others
    .map((p) => ({ p, score: similarity(p) }))
    .sort((a, b) => b.score - a.score)
    .slice(0, Math.floor(limit / 2))
    .map(({ p }) => p);

  for (let step = 1; picks.length < limit && step < shop.length; step++) {
    const next = shop[(index + step) % shop.length]!;
    if (next.id !== product.id && !picks.some((p) => p.id === next.id)) picks.push(next);
  }
  return picks;
}

/**
 * Past work shown on /custom. These are real belts we built, presented as
 * commissions rather than stock — several carry client-supplied artwork and
 * are intentionally not purchasable.
 */
export async function getCustomGalleryProducts(): Promise<Product[]> {
  const all = await loadProducts();
  return all.filter((p) => p.visibility.customGallery);
}

/** Effective price after any sale, in minor-unit-safe whole currency. */
export function effectivePrice(product: Product): number {
  return product.salePrice ?? product.price;
}

export function formatPrice(amount: number, currency = 'USD'): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
    minimumFractionDigits: amount % 1 === 0 ? 0 : 2,
  }).format(amount);
}
