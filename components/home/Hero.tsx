import Link from 'next/link';
import Button from '@/components/ui/Button';
import { site } from '@/lib/site';
import { formatPrice, listText } from '@/lib/format';
import { getShopProducts } from '@/lib/products';
import { toCard } from '@/lib/card';
import { ALL_BELTS_SLUG } from '@/lib/tiers';

/**
 * The belt at the top of the site. One of our own, chosen because no
 * promotion's name or logo is visible on it. To change it, run
 * scripts/make-brand-images.mjs with another photo and update this block.
 *
 * `slug` adds a caption linking to the belt, and only while it is on sale.
 */
const HERO = {
  src: '/hero/gold-eagle-championship-belt.webp',
  small: '/hero/gold-eagle-championship-belt-720.webp',
  alt: 'Championship belt with a cast gold eagle centre plate, two clear stones and matching side plates on a tooled burgundy leather strap',
  slug: 'world-tag-team-heavyweight-4mm-3d-cast-24k-gold',
  caption: 'Gold eagle belt on burgundy leather',
};

export default async function Hero() {
  const products = await getShopProducts();
  const cards = products.map(toCard);
  const shown = cards.find((c) => c.slug === HERO.slug);
  const lowest = Math.min(...cards.map((c) => c.from ?? c.price));
  const cheapest = Number.isFinite(lowest) ? lowest : null;

  const facts = [
    `Free shipping to the ${listText(site.shipping.freeTo)}`,
    `Ready to ship in ${site.fulfilment.processingTime}`,
    ...(site.warranty.available ? ['Warranty against manufacturing faults'] : []),
  ];

  return (
    <section className="border-b border-line bg-canvas" aria-labelledby="hero-title">
      <div className="mx-auto grid max-w-7xl grid-cols-[minmax(0,1fr)] gap-9 px-4 pb-14 pt-9 sm:px-6 sm:pb-16 sm:pt-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] lg:items-center lg:gap-14 lg:pb-20 lg:pt-16">
        <div className="max-w-xl">
          <h1 id="hero-title" className="text-4xl leading-[0.94] text-ink sm:text-5xl lg:text-[4.25rem]">
            Custom championship belts, <span className="text-plated">built by hand</span>
          </h1>

          <p className="mt-5 max-w-lg text-base leading-relaxed text-muted sm:text-lg">
            {cards.length > 0 ? `Choose one of our ${cards.length} designs or send us your own.` : 'Send us your design.'}{' '}
            We cut and plate the metal and stitch the leather strap in our own workshop.
            {cheapest !== null && ` Belts start at ${formatPrice(cheapest)}.`}
          </p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Button href={`/collections/${ALL_BELTS_SLUG}`} size="lg">
              Shop all belts
            </Button>
            <Button href="/build" variant="secondary" size="lg">
              Design your own
            </Button>
          </div>

          <ul className="mt-8 flex flex-col gap-2 text-sm text-muted">
            {facts.map((fact) => (
              <li key={fact} className="flex items-center gap-2.5">
                <span aria-hidden="true" className="h-1.5 w-1.5 shrink-0 rounded-full bg-gold" />
                {fact}
              </li>
            ))}
          </ul>
        </div>

        <figure className="order-first lg:order-none">
          <div className="border-plate relative aspect-[16/10] overflow-hidden rounded-plate bg-surface">
            {/*
              A plain img because next/image cannot offer two sizes while the
              image optimizer is off (see next.config.ts). Phones get the 720px
              copy, which looks the same at that size and is a third lighter:
              `sizes` says 55vw so that a screen with three dots per pixel
              does not ask for the big one.
            */}
            {/* eslint-disable-next-line @next/next/no-img-element -- see above */}
            <img
              src={HERO.src}
              srcSet={`${HERO.small} 720w, ${HERO.src} 922w`}
              sizes="(min-width: 641px) and (max-width: 1023px) 100vw, 55vw"
              width={922}
              height={576}
              alt={HERO.alt}
              fetchPriority="high"
              decoding="async"
              className="absolute inset-0 h-full w-full object-cover"
            />
          </div>
          {shown && (
            <figcaption className="mt-3 flex flex-wrap justify-between gap-x-4 gap-y-1 text-sm text-muted">
              <span>{HERO.caption}</span>
              <Link
                href={`/products/${shown.slug}`}
                className="text-link underline decoration-link/35 underline-offset-4 hover:decoration-link"
              >
                See this belt, {formatPrice(shown.price, shown.currency)}
              </Link>
            </figcaption>
          )}
        </figure>
      </div>
    </section>
  );
}
