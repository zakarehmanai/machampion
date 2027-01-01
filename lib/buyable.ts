/**
 * What the buy box needs from a product.
 *
 * The buy box runs in the browser, so everything it is given is copied into
 * the page. It used to get the whole product, including every photo and the
 * full description, both of which the page had already printed once.
 */

import type { Product } from './types';

export interface BuyableProduct
  extends Pick<
    Product,
    | 'id'
    | 'slug'
    | 'name'
    | 'price'
    | 'salePrice'
    | 'originalPrice'
    | 'currency'
    | 'inStock'
    | 'variants'
    | 'variantLabel'
  > {
  photo: { src: string; alt: string } | null;
}

export function toBuyable(product: Product): BuyableProduct {
  const first = product.images[0];
  return {
    id: product.id,
    slug: product.slug,
    name: product.name,
    price: product.price,
    salePrice: product.salePrice,
    originalPrice: product.originalPrice,
    currency: product.currency,
    inStock: product.inStock,
    variants: product.variants,
    variantLabel: product.variantLabel,
    photo: first ? { src: first.tiny ?? first.src, alt: first.alt } : null,
  };
}
