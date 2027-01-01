/**
 * Product search.
 *
 * Runs in the browser over the whole catalogue, so results appear as you type
 * and need no search service.
 *
 * Every word of the query has to be found somewhere on the belt. The earlier
 * version accepted the query's letters in order anywhere in the text, which in
 * a 200-letter description is almost always true: "spinner" returned 69 of 81
 * belts, while "Boxing belt" returned none because the phrase never appeared
 * whole.
 *
 * Small typing mistakes are still forgiven, one letter in a short word and two
 * in a long one.
 */

import { toCard, type CardProduct } from './card';
import type { Product } from './types';

export interface SearchProduct extends CardProduct {
  /** Lower-priority words: summary, builds, finish, colours, collection names. */
  text: string;
}

/** Only the card and the searchable words, because the list ships with the page. */
export function toSearchable(p: Product): SearchProduct {
  const card = toCard(p);
  delete card.blur;
  return {
    ...card,
    text: [
      p.category,
      p.collections.join(' '),
      p.materialTier,
      p.shortDescription,
      (p.variants ?? []).map((v) => v.name).join(' '),
      p.specs.plating,
      p.specs.stones,
      p.specs.leatherColour,
    ]
      .filter((t) => t && !t.startsWith('TODO'))
      .join(' '),
  };
}

export interface SearchHit {
  product: SearchProduct;
  score: number;
}

/**
 * Words that describe everything we sell. They are ignored next to a more
 * telling word, and on their own they return the whole shop.
 */
const GENERIC = new Set([
  'belt', 'championship', 'champion', 'title', 'replica', 'the', 'for', 'and', 'with', 'buy',
  'sale', 'best',
]);

const words = (s: string): string[] =>
  s
    .toLowerCase()
    .replace(/(\d)\s+(mm|k)\b/g, '$1$2')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
    .split(' ')
    .filter(Boolean)
    // "belts" and "belt" are the same search.
    .map((w) => (w.length > 3 && w.endsWith('s') && !w.endsWith('ss') ? w.slice(0, -1) : w));

/** Edit distance, stopping as soon as it passes `max`. */
function within(a: string, b: string, max: number): boolean {
  if (Math.abs(a.length - b.length) > max) return false;
  let prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const row = [i];
    let best = i;
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      row[j] = Math.min(prev[j]! + 1, row[j - 1]! + 1, prev[j - 1]! + cost);
      best = Math.min(best, row[j]!);
    }
    if (best > max) return false;
    prev = row;
  }
  return prev[b.length]! <= max;
}

/** How well one query word matches one word of the text, from 0 to 1. */
function wordScore(query: string, candidate: string): number {
  if (candidate === query) return 1;
  if (query.length >= 2 && candidate.startsWith(query)) return 0.8;
  if (query.length >= 4 && candidate.includes(query)) return 0.6;
  // Numbers and sizes must match exactly: 4mm is not a typo for 6mm.
  if (/\d/.test(query) || query.length < 4) return 0;
  if (candidate[0] !== query[0]) return 0;
  return within(query, candidate, query.length >= 7 ? 2 : 1) ? 0.4 : 0;
}

const bestIn = (query: string, list: string[]): number =>
  list.reduce((best, candidate) => Math.max(best, wordScore(query, candidate)), 0);

export function searchProducts(products: SearchProduct[], rawQuery: string): SearchHit[] {
  const all = words(rawQuery);
  if (rawQuery.trim().length < 2 || all.length === 0) return [];

  const telling = all.filter((w) => !GENERIC.has(w));
  if (telling.length === 0) return products.map((product) => ({ product, score: 0 }));

  const hits: SearchHit[] = [];
  for (const product of products) {
    const name = words(`${product.name} ${product.slug}`);
    const text = words(product.text);

    let score = 0;
    for (const query of telling) {
      const match = Math.max(bestIn(query, name) * 6, bestIn(query, text));
      if (match === 0) {
        score = 0;
        break;
      }
      score += match;
    }
    if (score > 0) hits.push({ product, score });
  }

  return hits.sort((a, b) => b.score - a.score);
}

/** Suggestions shown before anything is typed. Each one must return belts. */
export const SEARCH_SUGGESTIONS = [
  '24K gold',
  '6mm CNC',
  'Tag team',
  'Brass',
  'Red stones',
  'Silver',
] as const;
