'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import type { CardProduct } from '@/lib/card';
import {
  EMPTY_FILTERS,
  applyFilters,
  applySort,
  countActiveFilters,
  filterGroups,
  paginate,
  SORT_OPTIONS,
  type FilterKey,
  type Filters,
  type SortId,
} from '@/lib/filters';
import ProductCard from '@/components/product/ProductCard';
import FilterSidebar from './FilterSidebar';
import Pagination from './Pagination';
import { CloseIcon } from '@/components/ui/Icons';
import { useDialog } from '@/lib/useDialog';

interface Props {
  /** Every belt in the collection, as card data. */
  products: CardProduct[];
  /** Address of the collection's first page. */
  basePath: string;
  /** Which page of the unfiltered list the server drew. */
  page: number;
  perPage: number;
}

interface ViewState {
  filters: Filters;
  sort: SortId;
  /** Page within filtered results. Unfiltered pages have their own address. */
  page: number;
}

const START: ViewState = { filters: EMPTY_FILTERS, sort: 'featured', page: 1 };

/**
 * Filter, sort and page through a collection.
 *
 * Two kinds of page live here:
 *
 *  - The plain list. Each page has its own address (/page/2) and is drawn on
 *    the server, so customers can share it and search engines can follow it.
 *  - Filtered or sorted results. These exist only in this browser, with the
 *    choices kept in the address as ?material=brass. Nothing links to those
 *    addresses and their canonical is the plain collection, so they cannot
 *    fill search results with near-copies of the same page.
 *
 * It deliberately does NOT use `useSearchParams`. Reading it during render
 * stops the page being built ahead of time, which once shipped collection
 * pages with no products in the HTML at all.
 */
function parseSearch(search: string): ViewState {
  const sp = new URLSearchParams(search);
  const list = (key: string) => sp.get(key)?.split(',').filter(Boolean) ?? [];
  const sort = sp.get('sort');

  return {
    filters: {
      material: list('material'),
      league: list('league'),
      price: list('price'),
      mm: list('mm'),
    },
    sort: SORT_OPTIONS.some((o) => o.id === sort) ? (sort as SortId) : 'featured',
    page: Math.max(1, Math.floor(Number(sp.get('page')) || 1)),
  };
}

function toSearch({ filters, sort, page }: ViewState): string {
  const sp = new URLSearchParams();
  for (const key of Object.keys(filters) as FilterKey[]) {
    if (filters[key].length) sp.set(key, filters[key].join(','));
  }
  if (sort !== 'featured') sp.set('sort', sort);
  if (page > 1) sp.set('page', String(page));
  return sp.toString();
}

const isPlain = (view: ViewState) => countActiveFilters(view.filters) === 0 && view.sort === 'featured';

export default function CollectionView({ products, basePath, page, perPage }: Props) {
  const router = useRouter();
  const [view, setView] = useState<ViewState>(START);
  const [drawer, setDrawer] = useState(false);
  const top = useRef<HTMLDivElement>(null);

  const groups = useMemo(() => filterGroups(products), [products]);

  /* Adopt choices from the address after loading, and follow back/forward. */
  useEffect(() => {
    const sync = () => setView(parseSearch(window.location.search));
    sync();
    window.addEventListener('popstate', sync);
    return () => window.removeEventListener('popstate', sync);
  }, []);

  const commit = useCallback(
    (next: ViewState) => {
      const qs = toSearch(next);
      // On /page/2 a filter starts a new list, so it belongs to the first page's address.
      if (page > 1) {
        router.push(qs ? `${basePath}?${qs}` : basePath);
        return;
      }
      setView(next);
      window.history.replaceState(null, '', qs ? `${basePath}?${qs}` : basePath);
    },
    [basePath, page, router]
  );

  const toggle = (key: FilterKey, id: string) => {
    const list = view.filters[key];
    commit({
      ...view,
      page: 1,
      filters: {
        ...view.filters,
        [key]: list.includes(id) ? list.filter((x) => x !== id) : [...list, id],
      },
    });
  };

  const plain = isPlain(view);
  const result = useMemo(() => {
    const list = plain ? products : applySort(applyFilters(products, view.filters), view.sort);
    return paginate(list, plain ? page : view.page, perPage);
  }, [products, plain, view, page, perPage]);

  const active = groups.flatMap((g) =>
    g.options
      .filter((o) => view.filters[g.key].includes(o.id))
      .map((o) => ({ key: g.key, id: o.id, label: o.label }))
  );

  /* The phone drawer: lock the page behind it, and close on Escape. */
  const drawerPanel = useDialog(drawer, () => setDrawer(false));

  const first = (result.page - 1) * perPage + 1;
  const last = first + result.items.length - 1;
  const count = `${result.total} ${result.total === 1 ? 'belt' : 'belts'}`;
  const hasFilters = groups.length > 0;

  const sidebar = <FilterSidebar groups={groups} filters={view.filters} onToggle={toggle} />;

  return (
    <div ref={top} className={hasFilters ? 'grid scroll-mt-24 gap-10 lg:grid-cols-[14rem_1fr] lg:gap-12' : 'scroll-mt-24'}>
      {hasFilters && (
        <aside className="hidden lg:block" aria-label="Filters">
          {sidebar}
        </aside>
      )}

      <div>
        <div className="mb-6 flex items-center justify-between gap-4 border-b border-line pb-4">
          <p aria-live="polite" className="text-sm text-muted">
            {result.totalPages > 1 ? `${first}–${last} of ${count}` : count}
          </p>

          <div className="flex items-center gap-2 sm:gap-3">
            {hasFilters && (
              <button
                type="button"
                onClick={() => setDrawer(true)}
                className="border-plate h-11 rounded-plate px-4 font-body text-sm font-semibold text-ink hover:border-primary hover:text-link lg:hidden"
              >
                Filters{active.length > 0 && ` (${active.length})`}
              </button>
            )}

            <label>
              <span className="sr-only">Sort by</span>
              <select
                value={view.sort}
                onChange={(e) => commit({ ...view, page: 1, sort: e.target.value as SortId })}
                className="h-11 rounded-plate border border-subtle/25 bg-canvas px-3 font-body text-sm text-ink focus:border-primary focus:outline-none"
              >
                {SORT_OPTIONS.map((o) => (
                  <option key={o.id} value={o.id}>
                    {o.label}
                  </option>
                ))}
              </select>
            </label>
          </div>
        </div>

        {active.length > 0 && (
          <ul className="mb-6 flex flex-wrap items-center gap-2" aria-label="Filters in use">
            {active.map((chip) => (
              <li key={`${chip.key}-${chip.id}`}>
                <button
                  type="button"
                  onClick={() => toggle(chip.key, chip.id)}
                  aria-label={`Remove filter: ${chip.label}`}
                  className="inline-flex items-center gap-1.5 rounded-plate border border-primary/40 bg-primary/5 px-3 py-1.5 text-sm text-ink transition-colors hover:border-primary"
                >
                  {chip.label}
                  <CloseIcon className="h-3.5 w-3.5" />
                </button>
              </li>
            ))}
            <li>
              <button
                type="button"
                onClick={() => commit({ ...START, sort: view.sort })}
                className="px-2 py-1.5 text-sm font-semibold text-link hover:text-link-hover"
              >
                Clear all
              </button>
            </li>
          </ul>
        )}

        {result.items.length === 0 ? (
          <div className="border-plate rounded-plate bg-surface px-6 py-14 text-center">
            <h2 className="text-xl text-ink">No belts match those filters</h2>
            <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-muted">
              Remove one or two and try again. Any design can also be made with a different plate or
              strap if you ask us.
            </p>
            <button
              type="button"
              onClick={() => commit(START)}
              className="mt-7 rounded-plate border border-subtle/40 px-5 py-2.5 font-display text-sm uppercase tracking-wide text-ink hover:border-primary hover:text-link"
            >
              Clear filters
            </button>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:gap-x-5 sm:gap-y-10 xl:grid-cols-3">
              {result.items.map((p, i) => (
                <ProductCard key={p.id} product={p} priority={i < 2} as="h2" />
              ))}
            </div>

            {plain ? (
              <Pagination
                page={result.page}
                totalPages={result.totalPages}
                hrefFor={(n) => (n > 1 ? `${basePath}/page/${n}` : basePath)}
              />
            ) : (
              <Pagination
                page={result.page}
                totalPages={result.totalPages}
                onPage={(n) => {
                  commit({ ...view, page: n });
                  top.current?.scrollIntoView();
                }}
              />
            )}
          </>
        )}
      </div>

      {drawer && (
        <div className="fixed inset-0 z-[80] lg:hidden">
          <button
            type="button"
            aria-label="Close filters"
            tabIndex={-1}
            onClick={() => setDrawer(false)}
            className="absolute inset-0 bg-black/70"
          />
          <div
            ref={drawerPanel}
            role="dialog"
            aria-modal="true"
            aria-label="Filters"
            className="absolute inset-y-0 left-0 flex w-[min(21rem,90vw)] flex-col border-r border-line bg-canvas"
          >
            <div className="flex h-16 shrink-0 items-center justify-between border-b border-line px-5">
              <span className="font-body text-base font-semibold text-ink">Filters</span>
              <button
                type="button"
                onClick={() => setDrawer(false)}
                aria-label="Close filters"
                className="-mr-2 grid h-11 w-11 place-items-center text-ink hover:text-link"
              >
                <CloseIcon className="h-5 w-5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-5">{sidebar}</div>
            <div className="shrink-0 border-t border-line p-4">
              <button
                type="button"
                onClick={() => setDrawer(false)}
                className="w-full rounded-plate bg-primary px-5 py-3.5 font-display text-sm uppercase tracking-wide text-on-primary hover:bg-primary-hover"
              >
                Show {count}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
