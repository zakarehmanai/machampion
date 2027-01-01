import { NextResponse } from 'next/server';
import { getShopProducts } from '@/lib/products';
import { toCard } from '@/lib/card';

/*
 * Card data for every belt, as one static file.
 *
 * "Recently viewed" and the wishlist know only which belts to show, because
 * the list lives in the visitor's own browser. They fetch this when they have
 * something to show. Before, every product page carried the whole catalogue in
 * its HTML in case it was needed.
 *
 * Built ahead of time and refreshed like the pages, so it never costs a
 * database read per visitor.
 */
export const dynamic = 'force-static';
export const revalidate = 300;

export async function GET() {
  const cards = (await getShopProducts()).map((product) => {
    const card = toCard(product);
    delete card.blur;
    return card;
  });
  // A data file, not a page: keep it out of search results.
  return NextResponse.json(cards, { headers: { 'X-Robots-Tag': 'noindex' } });
}
