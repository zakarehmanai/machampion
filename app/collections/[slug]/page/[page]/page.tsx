import type { Metadata } from 'next';
import { notFound, permanentRedirect } from 'next/navigation';
import CollectionPage from '@/components/collection/CollectionPage';
import { collectionPath, getCollection } from '@/lib/collectionPage';
import { ALL_BELTS_SLUG, getMaterialTiers, LEAGUE_COLLECTIONS } from '@/lib/tiers';
import { pageMeta } from '@/lib/seoMeta';

export const revalidate = 300;

interface Params {
  params: Promise<{ slug: string; page: string }>;
}

/** Page 2 onwards of every collection long enough to need it. */
export async function generateStaticParams() {
  const tiers = await getMaterialTiers();
  const slugs = new Set([
    ALL_BELTS_SLUG,
    ...tiers.map((t) => t.slug),
    ...LEAGUE_COLLECTIONS.map((l) => l.slug),
  ]);

  const out: { slug: string; page: string }[] = [];
  for (const slug of slugs) {
    const data = await getCollection(slug);
    for (let n = 2; n <= (data?.totalPages ?? 1); n++) out.push({ slug, page: String(n) });
  }
  return out;
}

/** Only plain whole numbers: "02", "2.0" and "abc" would be copies of a real page. */
const pageNumber = (raw: string): number | null => (/^[1-9]\d{0,3}$/.test(raw) ? Number(raw) : null);

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug, page: raw } = await params;
  const page = pageNumber(raw);
  const data = await getCollection(slug);
  if (!data || !page || page > data.totalPages) return { title: 'Page not found' };

  return pageMeta({
    title: `${data.content.heading}, Page ${page}`,
    description: `Page ${page} of ${data.totalPages}: more ${data.name.toLowerCase()} designs, each made to order with your choice of plate thickness, leather colour and engraving.`,
    path: collectionPath(slug, page),
  });
}

export default async function Page({ params }: Params) {
  const { slug, page: raw } = await params;
  const page = pageNumber(raw);
  if (!page) notFound();
  // Page 1 already has an address.
  if (page === 1) permanentRedirect(collectionPath(slug));

  const data = await getCollection(slug);
  if (!data || page > data.totalPages) notFound();

  return <CollectionPage data={data} page={page} />;
}
