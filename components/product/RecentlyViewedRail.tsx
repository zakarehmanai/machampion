'use client';

import { useMemo } from 'react';
import type { CardProduct } from '@/lib/card';
import { useRecentlyViewed } from '@/lib/recentlyViewed';
import { useHydrated } from '@/lib/useHydrated';
import { useCatalogue } from '@/lib/useCatalogue';
import ProductCard from './ProductCard';
import SectionHeading from '@/components/ui/SectionHeading';

interface Props {
  /** Hide this slug: the visitor is already looking at it. */
  excludeSlug?: string;
}

/** One row on desktop. */
const MAX = 4;

export default function RecentlyViewedRail({ excludeSlug }: Props) {
  const slugs = useRecentlyViewed((s) => s.slugs);
  const hydrated = useHydrated();
  const wanted = useMemo(() => slugs.filter((s) => s !== excludeSlug), [slugs, excludeSlug]);
  const { cards } = useCatalogue(hydrated && wanted.length > 0);

  const items = useMemo(() => {
    const bySlug = new Map((cards ?? []).map((p) => [p.slug, p]));
    return wanted
      .map((s) => bySlug.get(s))
      .filter((p): p is CardProduct => Boolean(p))
      .slice(0, MAX);
  }, [wanted, cards]);

  // Nothing to show, or not loaded yet. It sits at the foot of the page, so
  // appearing late does not push anything the visitor is reading.
  if (items.length === 0) return null;

  return (
    <section aria-labelledby="recent-title" className="mt-16 border-t border-line pt-14">
      <SectionHeading eyebrow="Recently viewed" title="Pick up where you left off" titleId="recent-title" />
      <ul className="rail -mx-4 mt-10 flex gap-4 px-4 sm:mx-0 sm:grid sm:grid-cols-2 sm:gap-5 sm:px-0 lg:grid-cols-4">
        {items.map((product) => (
          <li key={product.id} className="w-64 shrink-0 sm:w-auto">
            <ProductCard product={product} />
          </li>
        ))}
      </ul>
    </section>
  );
}
