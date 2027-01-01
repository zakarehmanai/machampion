import type { Metadata } from 'next';
import Link from 'next/link';
import PageShell from '@/components/ui/PageShell';
import { seoFor } from '@/lib/seoMeta';
import { getMaterialTiers, LEAGUE_COLLECTIONS, ALL_BELTS_SLUG } from '@/lib/tiers';
import { formatPrice } from '@/lib/format';
import { collectionCounts, isListed, MIN_LISTED } from '@/lib/collectionCounts';

/*
 * Products come from the database, so a statically rendered page would keep
 * serving a build-time snapshot forever. The admin API also revalidates these
 * paths on demand; this is the fallback.
 */
export const revalidate = 300;

export const metadata: Metadata = { ...seoFor('/collections')! };

interface Shelf {
  slug: string;
  name: string;
  text: string;
  note: string;
}

/** Shop by metal and by sport, on one page. */
export default async function CollectionsPage() {
  const counts = await collectionCounts();
  const count = (slug: string) => counts.get(slug) ?? 0;

  // Under-stocked shelves are left off this index, same rule as the menus.
  const keep = async <T extends { slug: string }>(list: T[]): Promise<T[]> => {
    const shown = await Promise.all(list.map((item) => isListed(item.slug)));
    return list.filter((_, i) => shown[i]);
  };

  const sports = new Set(LEAGUE_COLLECTIONS.map((l) => l.slug));
  // Boxing is both a tier and a sport. It is listed once, under sport.
  const tiers = (await keep(await getMaterialTiers())).filter((t) => !sports.has(t.slug));
  const leagues = await keep(LEAGUE_COLLECTIONS);

  const byMaterial: Shelf[] = tiers.map((tier) => ({
    slug: tier.slug,
    name: tier.name,
    text: tier.blurb,
    // Only confirmed floors are printed. A draft "from" price that the real
    // catalogue contradicts is worse than no price at all.
    note: `${count(tier.slug)} belts${tier.confirmed ? ` from ${formatPrice(tier.priceFloor)}` : ''}`,
  }));

  const bySport: Shelf[] = leagues.map((league) => ({
    slug: league.slug,
    name: league.name,
    text: league.blurb,
    note: count(league.slug) >= MIN_LISTED ? `${count(league.slug)} belts` : 'Made to order',
  }));

  return (
    <PageShell
      path="/collections"
      name="Collections"
      title="Championship belt collections"
      intro="Shop by the metal a belt is made from, or by the sport it is for."
    >
      <Link
        href={`/collections/${ALL_BELTS_SLUG}`}
        className="border-plate mb-12 flex flex-wrap items-center justify-between gap-x-6 gap-y-2 rounded-plate bg-surface px-6 py-5 transition-colors hover:border-primary/40"
      >
        <span>
          <span className="block font-display text-2xl uppercase text-ink">All championship belts</span>
          <span className="mt-1 block text-sm text-muted">
            {count(ALL_BELTS_SLUG)} designs. Filter by metal, thickness, price and sport.
          </span>
        </span>
        <span className="text-sm font-semibold text-link">See all belts →</span>
      </Link>

      <ShelfList id="by-material" title="By plate material" shelves={byMaterial} />
      <ShelfList id="by-sport" title="By sport" shelves={bySport} className="mt-14" />

      <p className="mt-14 max-w-2xl border-t border-line pt-8 text-base leading-relaxed text-muted">
        Cannot find the design you want?{' '}
        <Link href="/custom" className="text-link underline decoration-link/35 underline-offset-4 hover:decoration-link">
          Have a belt made from your own artwork
        </Link>{' '}
        or read{' '}
        <Link
          href="/blog/how-to-choose-a-championship-belt"
          className="text-link underline decoration-link/35 underline-offset-4 hover:decoration-link"
        >
          how to choose a championship belt
        </Link>
        .
      </p>
    </PageShell>
  );
}

function ShelfList({ id, title, shelves, className = '' }: { id: string; title: string; shelves: Shelf[]; className?: string }) {
  if (shelves.length === 0) return null;
  return (
    <section aria-labelledby={id} className={className}>
      <h2 id={id} className="text-2xl text-ink">{title}</h2>
      <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {shelves.map((shelf) => (
          <li key={shelf.slug}>
            <Link
              href={`/collections/${shelf.slug}`}
              className="border-plate group flex h-full flex-col rounded-plate bg-surface px-5 py-5 transition-colors hover:border-primary/40"
            >
              <span className="text-base font-semibold text-ink group-hover:text-link">{shelf.name}</span>
              <span className="mt-1.5 text-sm leading-relaxed text-muted">{shelf.text}</span>
              <span className="mt-auto pt-4 text-sm text-link">{shelf.note}</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
