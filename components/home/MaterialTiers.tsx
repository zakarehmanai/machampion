import Link from 'next/link';
import SectionHeading from '@/components/ui/SectionHeading';
import { getMaterialTiers } from '@/lib/tiers';
import { collectionCounts, MIN_LISTED } from '@/lib/collectionCounts';
import { formatPrice } from '@/lib/format';

/** Shop by material. Only confirmed "from" prices are printed. */
export default async function MaterialTiers() {
  const counts = await collectionCounts();
  // Tiers with too few belts link to a near-empty shelf, so they are left out.
  const tiers = (await getMaterialTiers()).filter(
    (t) => (counts.get(t.slug) ?? 0) >= MIN_LISTED
  );
  if (tiers.length === 0) return null;

  const columns = tiers.length === 4 ? 'lg:grid-cols-4' : 'lg:grid-cols-3';

  return (
    <section className="border-t border-line py-14 sm:py-20" aria-labelledby="tiers-title">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <SectionHeading
          title="Shop by plate material"
          titleId="tiers-title"
          intro="The metal decides how sharp the detail looks, how heavy the belt is and what it costs."
          action={
            <Link
              href="/pricing"
              className="font-body text-xs font-semibold uppercase tracking-[0.16em] text-link transition-colors hover:text-link-hover"
            >
              Compare prices →
            </Link>
          }
        />

        <ul className={`mt-9 grid gap-4 sm:grid-cols-2 ${columns}`}>
          {tiers.map((tier) => (
            <li key={tier.id}>
              <Link
                href={`/collections/${tier.slug}`}
                className="border-plate plate-sheen group flex h-full flex-col rounded-plate bg-surface p-6 transition-colors duration-300 hover:border-primary/40"
              >
                <h3 className="text-xl text-ink transition-colors group-hover:text-link-hover">
                  {tier.name}
                </h3>

                <p className="mt-3 text-sm leading-relaxed text-muted">{tier.blurb}</p>

                <ul className="mt-5 flex flex-col gap-2">
                  {tier.specBullets.map((bullet) => (
                    <li key={bullet} className="flex gap-2.5 text-sm text-muted">
                      <span
                        aria-hidden="true"
                        className="mt-2 h-1 w-1 shrink-0 rounded-full bg-gold"
                      />
                      {bullet}
                    </li>
                  ))}
                </ul>

                {/* Draft floors are not printed. They were derived from competitor
                    pricing, and the real catalogue contradicted them. mt-auto
                    lines the last row up across cards of different length. */}
                <p className="mt-auto pt-6 text-sm text-muted">
                  {tier.confirmed ? (
                    <>
                      From{' '}
                      <span className="font-display text-2xl text-plated">{formatPrice(tier.priceFloor)}</span>
                    </>
                  ) : tier.id === 'fully-custom' ? (
                    'Priced from your design'
                  ) : (
                    'Priced by plate thickness'
                  )}
                </p>
              </Link>
            </li>
          ))}
        </ul>

      </div>
    </section>
  );
}
