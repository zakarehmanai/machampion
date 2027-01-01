import Image from 'next/image';
import Link from 'next/link';
import type { Product } from '@/lib/types';

/**
 * One belt in the "belts we have built" gallery.
 *
 * Some of these are also on sale, and some were made for one customer. The
 * gallery used to say "not for sale" under all of them, including belts with a
 * price in the shop, so each card now says which it is.
 */
export default function BuildCard({ build }: { build: Product }) {
  const photo = build.images[0];
  const onSale = build.visibility.shop;

  return (
    <figure className="border-plate flex h-full flex-col overflow-hidden rounded-plate bg-surface">
      {photo && (
        <div className="relative aspect-[4/3]">
          <Image
            src={photo.thumb ?? photo.src}
            alt={photo.alt}
            fill
            placeholder={photo.blurDataURL ? 'blur' : 'empty'}
            blurDataURL={photo.blurDataURL}
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            className="object-cover"
          />
        </div>
      )}
      <figcaption className="flex flex-1 flex-col p-5">
        <h3 className="font-body text-base font-semibold normal-case leading-snug text-ink">{build.name}</h3>
        <p className="mt-2 text-sm leading-relaxed text-muted">{build.shortDescription}</p>
        <p className="mt-auto pt-4 text-sm">
          {onSale ? (
            <Link
              href={`/products/${build.slug}`}
              className="text-link underline decoration-link/35 underline-offset-4 hover:decoration-link"
            >
              See this belt in the shop
            </Link>
          ) : (
            <span className="text-subtle">Made for one customer, not for sale</span>
          )}
        </p>
      </figcaption>
    </figure>
  );
}
