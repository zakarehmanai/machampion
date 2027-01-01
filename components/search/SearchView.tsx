'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { searchProducts, SEARCH_SUGGESTIONS, type SearchProduct } from '@/lib/search';
import ProductCard from '@/components/product/ProductCard';
import { SearchIcon } from '@/components/ui/Icons';

/** Enough to scan without loading every photo in the shop for a broad search. */
const STEP = 24;

export default function SearchView({ products }: { products: SearchProduct[] }) {
  const [query, setQuery] = useState('');
  const [shown, setShown] = useState(STEP);

  /*
   * The address can carry the search (/search?q=6mm), which is what makes a
   * result shareable and the back button useful. Read after loading, because
   * reading it during render would stop the page being built ahead of time.
   */
  useEffect(() => {
    const fromUrl = new URLSearchParams(window.location.search).get('q');
    if (fromUrl) setQuery(fromUrl.slice(0, 80));
  }, []);

  const search = (value: string) => {
    setQuery(value);
    setShown(STEP);
    const q = value.trim();
    window.history.replaceState(null, '', q ? `/search?q=${encodeURIComponent(q)}` : '/search');
  };

  const hits = useMemo(() => searchProducts(products, query), [products, query]);
  const searching = query.trim().length >= 2;

  return (
    <div>
      <div className="relative max-w-xl">
        <SearchIcon
          className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-subtle"
          aria-hidden="true"
        />
        <label htmlFor="site-search" className="sr-only">
          Search belts
        </label>
        <input
          id="site-search"
          type="search"
          enterKeyHint="search"
          autoComplete="off"
          value={query}
          maxLength={80}
          onChange={(e) => search(e.target.value)}
          placeholder="Try a metal, size or design"
          className="w-full rounded-plate border border-subtle/30 bg-surface py-4 pl-12 pr-4 font-body text-base text-ink placeholder:text-subtle focus:border-primary focus:outline-none"
        />
      </div>

      {!searching && (
        <div className="mt-6">
          <p className="font-body text-2xs font-semibold uppercase tracking-[0.2em] text-subtle">
            Popular searches
          </p>
          <ul className="mt-3 flex flex-wrap gap-2">
            {SEARCH_SUGGESTIONS.map((s) => (
              <li key={s}>
                <button
                  type="button"
                  onClick={() => search(s)}
                  className="rounded-plate border border-subtle/30 px-3.5 py-2 font-body text-sm text-ink transition-colors hover:border-primary hover:text-link"
                >
                  {s}
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="mt-10">
        <p aria-live="polite" className={searching && hits.length > 0 ? 'mb-6 text-sm text-muted' : 'sr-only'}>
          {searching
            ? `${hits.length} ${hits.length === 1 ? 'belt' : 'belts'} for “${query.trim()}”`
            : ''}
        </p>

        {searching && hits.length === 0 && (
          <div className="border-plate rounded-plate bg-surface px-6 py-12 text-center">
            <h2 className="text-xl text-ink">No belts found for “{query.trim()}”</h2>
            <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-muted">
              Try a shorter word, or look through every belt. If you have a design in mind that is
              not listed, we make belts to order from your artwork or a description.
            </p>
            <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
              <Link
                href="/collections/all-championship-belts"
                className="rounded-plate border border-subtle/40 px-5 py-2.5 font-display text-sm uppercase tracking-wide text-ink hover:border-primary hover:text-link"
              >
                See all belts
              </Link>
              <Link
                href="/build"
                className="rounded-plate bg-primary px-5 py-2.5 font-display text-sm uppercase tracking-wide text-on-primary hover:bg-primary-hover"
              >
                Design your own
              </Link>
            </div>
          </div>
        )}

        {hits.length > 0 && (
          <>
            <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:gap-x-5 sm:gap-y-10 lg:grid-cols-4">
              {hits.slice(0, shown).map(({ product }) => (
                <ProductCard key={product.id} product={product} as="h2" />
              ))}
            </div>
            {hits.length > shown && (
              <div className="mt-10 flex justify-center">
                <button
                  type="button"
                  onClick={() => setShown((n) => n + STEP)}
                  className="rounded-plate border border-subtle/40 px-6 py-3 font-display text-sm uppercase tracking-wide text-ink hover:border-primary hover:text-link"
                >
                  Show more ({hits.length - shown} left)
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
