import type { Metadata } from 'next';
import PageShell from '@/components/ui/PageShell';
import SearchView from '@/components/search/SearchView';
import { getShopProducts } from '@/lib/products';
import { toSearchable } from '@/lib/search';

/*
 * Products come from the database, so a statically rendered page would keep
 * serving a build-time snapshot forever. The admin API also revalidates these
 * paths on demand; this is the fallback.
 */
export const revalidate = 300;

export const metadata: Metadata = {
  title: 'Search Championship Belts',
  description: 'Search championship belts by metal, plate thickness, colour or design.',
  alternates: { canonical: '/search' },
  robots: { index: false, follow: true },
};

export default async function SearchPage() {
  // The list ships with the page and search runs in the browser, so results
  // are instant.
  const products = (await getShopProducts()).map(toSearchable);

  return (
    <PageShell eyebrow="Search" title="Find your belt">
      <SearchView products={products} />
    </PageShell>
  );
}
