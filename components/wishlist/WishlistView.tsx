'use client';

import { useMemo } from 'react';
import type { CardProduct } from '@/lib/card';
import { useWishlist } from '@/lib/wishlist';
import { useHydrated } from '@/lib/useHydrated';
import { useCatalogue } from '@/lib/useCatalogue';
import ProductCard from '@/components/product/ProductCard';
import CardSkeleton from '@/components/product/CardSkeleton';
import EmptyState from '@/components/ui/EmptyState';

const GRID = 'grid grid-cols-2 gap-x-4 gap-y-8 sm:gap-x-5 sm:gap-y-10 lg:grid-cols-4';

export default function WishlistView() {
  const slugs = useWishlist((s) => s.slugs);
  const clear = useWishlist((s) => s.clear);
  const hydrated = useHydrated();
  const { cards, failed, retry } = useCatalogue(hydrated && slugs.length > 0);

  const items = useMemo(() => {
    const bySlug = new Map((cards ?? []).map((p) => [p.slug, p]));
    return slugs.map((s) => bySlug.get(s)).filter((p): p is CardProduct => Boolean(p));
  }, [slugs, cards]);

  if (failed) {
    return (
      <div className="border-plate rounded-plate bg-surface px-6 py-14 text-center">
        <p className="text-base text-ink">We could not load your saved belts.</p>
        <p className="mt-2 text-sm text-muted">They are still saved on this device.</p>
        <button
          type="button"
          onClick={retry}
          className="mt-6 rounded-plate border border-subtle/40 px-5 py-2.5 font-display text-sm uppercase tracking-wide text-ink hover:border-primary hover:text-link"
        >
          Try again
        </button>
      </div>
    );
  }

  /* Saved belts live in this browser, so nothing is known until the page has
     loaded. Placeholders avoid flashing "empty" at someone who has saved some. */
  if (!hydrated || (slugs.length > 0 && !cards)) {
    return (
      <div className={GRID} aria-busy="true" aria-label="Loading your wishlist">
        {Array.from({ length: 4 }, (_, i) => (
          <CardSkeleton key={i} />
        ))}
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <EmptyState
        title="Nothing saved yet"
        body="Tap the heart on any belt to keep it here. Your wishlist is stored on this device, so you do not need an account."
        ctaLabel="Browse all belts"
        ctaHref="/collections/all-championship-belts"
      />
    );
  }

  return (
    <div>
      <div className="mb-8 flex items-center justify-between gap-4">
        <p className="font-body text-2xs uppercase tracking-[0.16em] text-subtle">
          {items.length} saved
        </p>
        <button
          type="button"
          onClick={clear}
          className="font-body text-2xs font-semibold uppercase tracking-[0.14em] text-link hover:text-link-hover"
        >
          Clear all
        </button>
      </div>

      <div className={GRID}>
        {items.map((product) => (
          <ProductCard key={product.id} product={product} as="h2" />
        ))}
      </div>
    </div>
  );
}
