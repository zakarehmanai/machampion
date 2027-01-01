import type { CSSProperties } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import type { CardProduct } from '@/lib/card';
import { formatPrice } from '@/lib/format';
import WishlistButton from './WishlistButton';
import PriceDisplay from './PriceDisplay';

interface Props {
  product: CardProduct;
  /**
   * A horizontal rail on phones, a normal grid cell from `sm` up. Lets one list
   * serve both layouts, so the homepage no longer renders every card twice.
   */
  railOnMobile?: boolean;
  /** For cards visible without scrolling: loads the photo first. */
  priority?: boolean;
  /** Heading level that fits the page this card sits on. */
  as?: 'h2' | 'h3';
}

/**
 * Shop product card.
 *
 * Deliberately simple: photo, name, price and the choice of builds. The whole
 * card is one link. Choosing leather, size and engraving happens on the
 * product page, where a customer has to go anyway before a belt can be made.
 *
 * The photo is the small copy made by scripts/build-thumbs.mjs. The second
 * photo is a CSS background that only gets its address while a mouse is over
 * the card, so phones, which cannot hover, never download it. It used to load
 * at full size on every card on every device.
 */
export default function ProductCard({
  product,
  railOnMobile = false,
  priority = false,
  as: Heading = 'h3',
}: Props) {
  const { price, original, discountPercent, currency } = product;
  const width = railOnMobile ? 'w-[72vw] max-w-[19rem] shrink-0 sm:w-auto sm:max-w-none' : '';

  return (
    <article className={`relative ${width}`}>
      {/* Sibling of the Link, not a child: a <button> inside an <a> is invalid
          HTML and the click would navigate instead of saving. */}
      <WishlistButton slug={product.slug} name={product.name} />

      <Link href={`/products/${product.slug}`} className="group block">
        <div className="border-plate relative aspect-[4/3] overflow-hidden rounded-plate bg-surface transition-colors duration-300 group-hover:border-gold/60">
          {product.image && (
            <Image
              src={product.image}
              alt={product.alt}
              fill
              priority={priority}
              fetchPriority={priority ? 'high' : undefined}
              placeholder={product.blur ? 'blur' : 'empty'}
              blurDataURL={product.blur}
              sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 22vw"
              className="object-cover"
            />
          )}
          {product.hover && (
            <span
              aria-hidden="true"
              className="card-hover-photo"
              style={{ '--photo': `url("${product.hover}")` } as CSSProperties}
            />
          )}

          {/* Only ever shown for a real saving, see lib/pricing.ts. */}
          {discountPercent !== null && (
            <span className="absolute left-3 top-3 rounded-plate bg-primary px-2 py-1 font-body text-2xs font-bold uppercase tracking-wider text-on-primary">
              −{discountPercent}%
            </span>
          )}
        </div>

        <div className="pt-3.5">
          <Heading className="line-clamp-2 font-body text-sm font-semibold normal-case leading-snug tracking-normal text-ink transition-colors group-hover:text-link-hover">
            {product.name}
          </Heading>

          {/* The headline price is the build the photos show, so it matches the
              page the customer lands on. The line under it says there are
              cheaper builds without changing that. */}
          <PriceDisplay
            price={{ current: price, original, discountPercent, currency }}
            size="sm"
            showBadge={false}
            className="mt-2"
          />
          {product.builds > 1 && product.from !== null && product.from < price && (
            <p className="mt-0.5 text-xs text-muted">
              {product.builds} builds from {formatPrice(product.from, currency)}
            </p>
          )}
        </div>
      </Link>
    </article>
  );
}
