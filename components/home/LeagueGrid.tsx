import Link from 'next/link';
import SectionHeading from '@/components/ui/SectionHeading';
import Button from '@/components/ui/Button';
import { LEAGUE_COLLECTIONS } from '@/lib/tiers';
import { collectionCounts, isListed, MIN_LISTED } from '@/lib/collectionCounts';

/**
 * Shop by sport.
 *
 * Deliberately uses sport names, not league trademarks: "Football", not the
 * NFL wordmark.
 *
 * A sport appears when it has belts on the shelf or a made-to-order page that
 * explains what we can build for it. Sports with neither stay out, because a
 * tile that leads to an empty page tells a visitor the shop is empty.
 */
export default async function LeagueGrid() {
  const counts = await collectionCounts();
  const shown = await Promise.all(LEAGUE_COLLECTIONS.map((league) => isListed(league.slug)));
  const leagues = LEAGUE_COLLECTIONS.filter((_, i) => shown[i]);
  if (leagues.length === 0) return null;

  return (
    <section className="border-t border-line py-14 sm:py-20" aria-labelledby="leagues-title">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <SectionHeading
          title="Belts for your sport or league"
          titleId="leagues-title"
          intro="Most of our ready designs are wrestling belts. For a fight night, a gym or a fantasy league, we make one with your name and logo on it."
          action={<Button href="/build">Design your league belt</Button>}
        />

        <ul className="mt-9 grid gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-5">
          {leagues.map((league) => {
            const count = counts.get(league.slug) ?? 0;
            return (
              <li key={league.id}>
                <Link
                  href={`/collections/${league.slug}`}
                  className="border-plate group flex h-full items-center justify-between gap-4 rounded-plate bg-surface p-5 transition-colors hover:border-primary/40 lg:flex-col lg:items-start"
                >
                  <span>
                    <span className="block font-body text-base font-semibold text-ink transition-colors group-hover:text-link">
                      {league.name}
                    </span>
                    <span className="mt-1 block text-sm leading-snug text-muted">{league.blurb}</span>
                  </span>
                  <span className="shrink-0 text-sm text-link">
                    {count >= MIN_LISTED ? `${count} belts` : 'Made to order'}
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
