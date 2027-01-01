/**
 * Build names and the price of each build across the shop.
 *
 * The same build was typed several ways in the admin panel ("4mm Sd",
 * "4mm SD", "4mm Standard"; "10mm cnc", "10 mm cnc"). Tidying the name for
 * display is safe because carts, orders and checkout all identify a build by
 * its id, never by its name.
 */

import type { Product } from './types';

/** "4mm cnc  stacked" gives "4mm CNC Stacked". Unknown names are only trimmed. */
export function tidyBuildName(raw: string): string {
  const name = raw.replace(/\s+/g, ' ').trim();
  const match = /^(\d+(?:\.\d+)?)\s*mm\b\s*(.*)$/i.exec(name);
  if (!match) return name;

  const rest = match[2]!
    .toLowerCase()
    .replace(/\bsd\b/g, 'standard')
    .replace(/\bstack\b/g, 'stacked')
    .split(' ')
    .filter(Boolean)
    .map((word) => (['cnc', 'hd', '3d'].includes(word) ? word.toUpperCase() : word[0]!.toUpperCase() + word.slice(1)))
    .join(' ');

  return rest ? `${match[1]}mm ${rest}` : `${match[1]}mm`;
}

/**
 * The heading above the list of builds. On 61 belts the product's name or a
 * price had been typed into this field, so the page read, for example, "6MM
 * CNC 24K GOLD DUAL PLATED: 4mm CNC". Anything longer than a couple of words,
 * or that reads like a product name, falls back to "Build".
 */
export function tidyVariantLabel(raw: string | null | undefined): string {
  const label = raw?.replace(/\s+/g, ' ').trim() ?? '';
  const usable = label !== '' && label.length <= 20 && !/\d|\$|belt|champion/i.test(label);
  return usable ? label : 'Build';
}

export interface BuildPrice {
  name: string;
  min: number;
  max: number;
  /** How many belts can be ordered in this build. */
  belts: number;
  currency: string;
}

/** Each build with its real price range, read from the belts on sale. */
export function buildPrices(products: Product[]): BuildPrice[] {
  const found = new Map<string, BuildPrice>();

  for (const product of products) {
    for (const variant of product.variants ?? []) {
      const name = tidyBuildName(variant.name);
      const seen = found.get(name);
      if (seen) {
        seen.min = Math.min(seen.min, variant.salePrice);
        seen.max = Math.max(seen.max, variant.salePrice);
        seen.belts += 1;
      } else {
        found.set(name, {
          name,
          min: variant.salePrice,
          max: variant.salePrice,
          belts: 1,
          currency: product.currency,
        });
      }
    }
  }

  return [...found.values()].sort((a, b) => a.min - b.min || a.max - b.max);
}
