/**
 * Collection filtering, sorting and pagination.
 *
 * Pure functions over a card list: no React, no URL parsing, so they are easy
 * to test.
 *
 * Prices here are the ones printed on the cards. Filtering used to run on the
 * product's base price instead, which on ten belts is not the price shown, so
 * "$300 – $500" could return a card marked $550.
 */

import type { CardProduct } from './card';
import { LEAGUE_COLLECTIONS } from './leagues';

export const PRICE_BANDS = [
  { id: 'under-300', label: 'Under $300', min: 0, max: 300 },
  { id: '300-450', label: '$300 to $449', min: 300, max: 450 },
  { id: '450-600', label: '$450 to $599', min: 450, max: 600 },
  { id: 'over-600', label: '$600 and over', min: 600, max: Infinity },
] as const;

/** Ids match MaterialTierId in lib/types.ts and the ids in data/tiers.json. */
const MATERIALS = [
  { id: 'brass', label: 'Brass' },
  { id: 'zinc', label: 'Zinc' },
  { id: '24k-gold', label: '24K gold' },
  { id: 'hd-cnc-premium', label: 'HD and CNC' },
  { id: 'boxing', label: 'Boxing' },
  { id: 'fully-custom', label: 'Fully custom' },
] as const;

export const SORT_OPTIONS = [
  { id: 'featured', label: 'Featured' },
  { id: 'price-asc', label: 'Price: low to high' },
  { id: 'price-desc', label: 'Price: high to low' },
  { id: 'name-asc', label: 'Name: A to Z' },
] as const;

export type SortId = (typeof SORT_OPTIONS)[number]['id'];

export type FilterKey = 'material' | 'league' | 'price' | 'mm';
export type Filters = Record<FilterKey, string[]>;

export const EMPTY_FILTERS: Filters = { material: [], league: [], price: [], mm: [] };

/** One test per filter group, used both for filtering and for the counts. */
const MATCH: Record<FilterKey, (product: CardProduct, id: string) => boolean> = {
  material: (p, id) => p.tier === id || p.collections.includes(id),
  league: (p, id) => p.category === id || p.collections.includes(id),
  price: (p, id) => {
    const band = PRICE_BANDS.find((b) => b.id === id);
    return band ? p.price >= band.min && p.price < band.max : false;
  },
  mm: (p, id) => p.mm.includes(Number(id)),
};

const KEYS = Object.keys(MATCH) as FilterKey[];

/** Options inside a group widen the results; separate groups narrow them. */
export function applyFilters(products: CardProduct[], filters: Filters): CardProduct[] {
  return products.filter((p) =>
    KEYS.every((key) => filters[key].length === 0 || filters[key].some((id) => MATCH[key](p, id)))
  );
}

export interface FilterOption {
  id: string;
  label: string;
  count: number;
}

export interface FilterGroup {
  key: FilterKey;
  legend: string;
  options: FilterOption[];
}

/**
 * The filters worth offering for this list of belts.
 *
 * Options with no belts behind them are left out, and so is a whole group that
 * could not narrow anything. The panel used to list every sport and a strap
 * size filter that matched every belt, so most clicks led to an empty page or
 * changed nothing.
 */
export function filterGroups(products: CardProduct[]): FilterGroup[] {
  const mm = [...new Set(products.flatMap((p) => p.mm))].sort((a, b) => a - b);

  const groups: { key: FilterKey; legend: string; options: { id: string; label: string }[] }[] = [
    { key: 'material', legend: 'Material', options: [...MATERIALS] },
    { key: 'mm', legend: 'Plate thickness', options: mm.map((n) => ({ id: String(n), label: `${n}mm` })) },
    { key: 'price', legend: 'Price', options: PRICE_BANDS.map(({ id, label }) => ({ id, label })) },
    { key: 'league', legend: 'Sport', options: LEAGUE_COLLECTIONS.map((l) => ({ id: l.id, label: l.name })) },
  ];

  return groups
    .map(({ key, legend, options }) => ({
      key,
      legend,
      options: options
        .map((o) => ({ ...o, count: products.filter((p) => MATCH[key](p, o.id)).length }))
        .filter((o) => o.count > 0),
    }))
    .filter((g) => g.options.length > 1);
}

export function applySort(products: CardProduct[], sort: SortId): CardProduct[] {
  const out = products.slice();

  switch (sort) {
    case 'price-asc':
      return out.sort((a, b) => a.price - b.price);
    case 'price-desc':
      return out.sort((a, b) => b.price - a.price);
    case 'name-asc':
      return out.sort((a, b) => a.name.localeCompare(b.name));
    case 'featured':
    default:
      return out.sort((a, b) => Number(b.featured) - Number(a.featured));
  }
}

export interface Paged<T> {
  items: T[];
  page: number;
  totalPages: number;
  total: number;
}

export function paginate<T>(items: T[], page: number, perPage: number): Paged<T> {
  const total = items.length;
  const totalPages = Math.max(1, Math.ceil(total / perPage));
  const safePage = Math.min(Math.max(1, page), totalPages);
  const start = (safePage - 1) * perPage;

  return { items: items.slice(start, start + perPage), page: safePage, totalPages, total };
}

export function countActiveFilters(filters: Filters): number {
  return KEYS.reduce((n, key) => n + filters[key].length, 0);
}
