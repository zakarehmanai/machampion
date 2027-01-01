import type { MetadataRoute } from 'next';
import { site } from '@/lib/site';
import { getShopProducts } from '@/lib/products';
import { getPosts } from '@/lib/blog';
import { collectionPath, getCollection } from '@/lib/collectionPage';
import { ALL_BELTS_SLUG, getMaterialTiers, LEAGUE_COLLECTIONS } from '@/lib/tiers';
import { POLICY_SLUGS } from '@/lib/policies';

/**
 * /sitemap.xml: every page we want found, and nothing else.
 *
 * Built by the app rather than after the build, so a belt added in the admin
 * panel is listed within the hour instead of at the next deploy.
 *
 * Dates are real or absent. Every page used to claim it changed at the last
 * deploy. Google compares the date with the page, and once it finds dates that
 * are not true it stops using them for the whole site.
 */
export const revalidate = 3600;

/**
 * Priority and change frequency from the SEO team's sitemap specification.
 * Google ignores both values; Bing and some smaller crawlers still read them.
 */
type Rule = [priority: number, changeFrequency: NonNullable<MetadataRoute.Sitemap[number]['changeFrequency']>];

const RULES: Record<string, Rule> = {
  '/': [1.0, 'daily'],
  '/build': [0.95, 'weekly'],
  '/custom': [0.9, 'weekly'],
  '/blog': [0.9, 'daily'],
  '/about': [0.8, 'monthly'],
  '/pricing': [0.8, 'monthly'],
  '/reviews': [0.8, 'weekly'],
  '/faqs': [0.75, 'monthly'],
  '/contact': [0.75, 'monthly'],
  '/collections': [0.6, 'monthly'],
  '/collections/all-championship-belts': [0.95, 'weekly'],
  '/collections/custom-championship-belts': [0.9, 'weekly'],
  '/collections/wrestling-championship-belts': [0.9, 'weekly'],
  '/collections/brass-championship-belts': [0.8, 'monthly'],
  '/collections/zinc-championship-belts': [0.8, 'monthly'],
  '/collections/24k-gold-championship-belts': [0.8, 'monthly'],
  '/collections/hd-cnc-championship-belts': [0.8, 'monthly'],
};

const COLLECTION: Rule = [0.85, 'weekly'];
const PRODUCT: Rule = [0.8, 'weekly'];
const POST: Rule = [0.7, 'monthly'];
const POLICY: Rule = [0.3, 'yearly'];

/** Enough for image search to find each belt without listing 581 photos. */
const PHOTOS = 5;

const absolute = (path: string) =>
  path.startsWith('http') ? path : `${site.url}${path === '/' ? '' : path}`;

const newest = (dates: (string | undefined)[]): string | undefined =>
  dates.filter((d): d is string => Boolean(d)).sort().at(-1);

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [products, posts, tiers] = await Promise.all([getShopProducts(), getPosts(), getMaterialTiers()]);

  const entry = (
    path: string,
    fallback: Rule,
    lastModified?: string,
    images?: string[]
  ): MetadataRoute.Sitemap[number] => {
    const [priority, changeFrequency] = RULES[path] ?? fallback;
    return {
      url: absolute(path),
      priority,
      changeFrequency,
      ...(lastModified && { lastModified }),
      ...(images?.length && { images }),
    };
  };

  const catalogueDate = newest(products.map((p) => p.updatedAt));
  const postsDate = newest(posts.map((p) => p.updated));

  const slugs = new Set([
    ALL_BELTS_SLUG,
    ...tiers.map((t) => t.slug),
    ...LEAGUE_COLLECTIONS.map((l) => l.slug),
  ]);
  const collections = (await Promise.all([...slugs].map(getCollection))).filter(
    (c): c is NonNullable<typeof c> => Boolean(c?.indexable)
  );

  return [
    entry('/', PRODUCT, catalogueDate),
    entry('/collections', COLLECTION, catalogueDate),
    ...collections.map((c) =>
      entry(collectionPath(c.slug), COLLECTION, newest(c.products.map((p) => p.updatedAt)))
    ),
    ...['/custom', '/build', '/pricing', '/about', '/faqs', '/reviews', '/contact'].map((path) =>
      entry(path, COLLECTION)
    ),
    entry('/blog', POST, postsDate),
    ...posts.map((p) => entry(`/blog/${p.slug}`, POST, p.updated)),
    ...products.map((p) =>
      entry(
        `/products/${p.slug}`,
        PRODUCT,
        p.updatedAt,
        p.images.slice(0, PHOTOS).map((i) => absolute(i.src))
      )
    ),
    // Draft policies are marked noindex, so they are listed only once approved.
    ...(site.policies.approved ? POLICY_SLUGS.map((slug) => entry(`/policies/${slug}`, POLICY)) : []),
  ];
}
