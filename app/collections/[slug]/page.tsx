import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import CollectionPage from '@/components/collection/CollectionPage';
import { collectionPath, fallbackDescription, getCollection } from '@/lib/collectionPage';
import { ALL_BELTS_SLUG, getMaterialTiers, LEAGUE_COLLECTIONS } from '@/lib/tiers';
import { pageMeta, seoFor } from '@/lib/seoMeta';

/*
 * Products come from the database, so a statically rendered page would keep
 * serving a build-time snapshot forever. The admin API also revalidates these
 * paths on demand; this is the fallback.
 */
export const revalidate = 300;

interface Params {
  params: Promise<{ slug: string }>;
}

/** Every collection is built ahead of time, including the made-to-order ones. */
export async function generateStaticParams() {
  const tiers = await getMaterialTiers();
  const slugs = [ALL_BELTS_SLUG, ...tiers.map((t) => t.slug), ...LEAGUE_COLLECTIONS.map((l) => l.slug)];
  return [...new Set(slugs)].map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  const data = await getCollection(slug);
  if (!data) return { title: 'Collection not found' };

  const path = collectionPath(slug);
  // Hand-written search copy wins; a new collection still gets a sensible default.
  const meta =
    seoFor(path) ??
    pageMeta({ title: data.content.heading, description: fallbackDescription(data), path });

  /*
   * An empty collection is a thin page: "nothing listed here" in search
   * results makes the whole site look empty. It stays out until it has stock,
   * then lets itself in with no change needed.
   */
  return data.indexable ? meta : { ...meta, robots: { index: false, follow: true } };
}

export default async function Page({ params }: Params) {
  const { slug } = await params;
  const data = await getCollection(slug);
  if (!data) notFound();

  return <CollectionPage data={data} page={1} />;
}
