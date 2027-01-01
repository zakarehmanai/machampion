/**
 * Structured data builders.
 *
 * All JSON-LD is generated here rather than inline in pages, so a field is
 * defined once and cannot drift between the markup and the visible page —
 * which is exactly what gets rich results suppressed.
 *
 * Rule followed throughout: never emit a property we cannot substantiate.
 * An absent `aggregateRating` costs nothing; a fabricated one is a
 * manual-action risk and, for reviews, unlawful in several jurisdictions.
 */

import { site, sameAs } from './site';
import { resolvePrice } from './pricing';
import { SEARCH_BRAND } from './seoMeta';
import type { Review } from './reviews';
import type { Product } from './types';

const abs = (path: string): string =>
  path.startsWith('http') ? path : `${site.url.replace(/\/$/, '')}${path}`;

export interface Crumb {
  name: string;
  path: string;
}

/** Organization — emitted once, site-wide. */
export function organizationJsonLd() {
  const profiles = sameAs();

  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    '@id': `${site.url}/#organization`,
    name: site.name,
    alternateName: SEARCH_BRAND,
    legalName: site.legalName,
    description: site.description,
    url: site.url,
    // The square plate mark, drawn by scripts/make-brand-images.mjs.
    logo: `${site.url}/logo.png`,
    ...(profiles.length > 0 && { sameAs: profiles }),
    ...(site.email && { email: site.email }),
    ...(site.whatsapp && {
      contactPoint: {
        '@type': 'ContactPoint',
        contactType: 'customer service',
        telephone: `+${site.whatsapp}`,
        availableLanguage: ['en'],
      },
    }),
    // Address is only emitted when we actually hold one — a partial
    // PostalAddress is worse than none.
    ...(site.address.city &&
      site.address.country && {
        address: {
          '@type': 'PostalAddress',
          ...(site.address.street && { streetAddress: site.address.street }),
          addressLocality: site.address.city,
          ...(site.address.region && { addressRegion: site.address.region }),
          ...(site.address.postalCode && { postalCode: site.address.postalCode }),
          addressCountry: site.address.country,
        },
      }),
    ...(site.foundedYear && { foundingDate: String(site.foundedYear) }),
  };
}

/**
 * WebPage node for a single URL.
 *
 * Included because the SEO sheet asks for it. Being straight about its worth:
 * Google does not surface WebPage markup in results, so this is housekeeping
 * that completes the graph rather than something that will move rankings. The
 * Product and Breadcrumb types below are the ones Google still shows.
 */
export function webPageJsonLd({
  path,
  name,
  description,
}: {
  path: string;
  name: string;
  description: string;
}) {
  const url = path === '/' ? `${site.url}/` : `${site.url}${path}`;

  return {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    '@id': `${url}#webpage`,
    url,
    name,
    description,
    isPartOf: { '@id': `${site.url}/#website` },
    about: { '@id': `${site.url}/#organization` },
    inLanguage: 'en-US',
  };
}

/**
 * WebSite. Google takes the site name from this. It stopped showing a search
 * box under results in November 2024, so the search action below earns nothing
 * there; it is harmless and other search engines can read it.
 */
export function webSiteJsonLd() {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': `${site.url}/#website`,
    /*
     * Search engines show one of these above the page title. The web address
     * and the page titles say "MA Wrestling Belts", so it has to be one of
     * the names on offer or the two will not match.
     */
    name: SEARCH_BRAND,
    alternateName: [site.name, new URL(site.url).hostname.replace(/^www\./, '')],
    url: site.url,
    publisher: { '@id': `${site.url}/#organization` },
    potentialAction: {
      '@type': 'SearchAction',
      target: {
        '@type': 'EntryPoint',
        urlTemplate: `${site.url}/search?q={search_term_string}`,
      },
      'query-input': 'required name=search_term_string',
    },
  };
}

export function breadcrumbJsonLd(crumbs: Crumb[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: crumbs.map((crumb, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: crumb.name,
      item: abs(crumb.path),
    })),
  };
}

interface ProductJsonLdOptions {
  product: Product;
  /** Only supplied when real, verified reviews exist. */
  rating?: { value: number; count: number } | null;
  /** The published reviews, exactly as the page shows them. */
  reviews?: Pick<Review, 'name' | 'rating' | 'date' | 'title' | 'body'>[];
}

/** Free delivery and how long it takes, for the countries we name on the site. */
function shippingJsonLd(currency: string) {
  const days = ([minValue, maxValue]: readonly [number, number]) => ({
    '@type': 'QuantitativeValue',
    minValue,
    maxValue,
    unitCode: 'DAY',
  });

  return {
    '@type': 'OfferShippingDetails',
    shippingRate: { '@type': 'MonetaryAmount', value: 0, currency },
    shippingDestination: site.shipping.freeToCodes.map((addressCountry) => ({
      '@type': 'DefinedRegion',
      addressCountry,
    })),
    deliveryTime: {
      '@type': 'ShippingDeliveryTime',
      handlingTime: days(site.fulfilment.processingDays),
      transitTime: days(site.fulfilment.shippingDays),
    },
  };
}

export function productJsonLd({ product, rating, reviews = [] }: ProductJsonLdOptions) {
  /*
   * The price of the build the page opens on. This used the product's base
   * price before, which on ten belts is not the price a visitor sees. Google
   * drops or penalises listings whose markup and page disagree.
   */
  const price = resolvePrice(product);

  return {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name,
    description: product.shortDescription,
    sku: product.id,
    url: abs(`/products/${product.slug}`),
    image: product.images.slice(0, 8).map((image) => abs(image.src)),
    brand: { '@type': 'Brand', name: site.name },
    ...(product.specs.plateMaterial &&
      !product.specs.plateMaterial.startsWith('TODO') && {
        material: product.specs.plateMaterial,
      }),
    offers: {
      '@type': 'Offer',
      url: abs(`/products/${product.slug}`),
      price: price.current,
      priceCurrency: price.currency,
      itemCondition: 'https://schema.org/NewCondition',
      availability: product.inStock
        ? 'https://schema.org/InStock'
        : 'https://schema.org/OutOfStock',
      seller: { '@id': `${site.url}/#organization` },
      ...(site.shipping.freeToCodes.length > 0 && {
        shippingDetails: shippingJsonLd(price.currency),
      }),
    },
    // Omitted entirely when there are no reviews. Google issues manual
    // actions for aggregateRating that does not match visible content.
    ...(rating && rating.count > 0
      ? {
          aggregateRating: {
            '@type': 'AggregateRating',
            ratingValue: rating.value,
            reviewCount: rating.count,
          },
          review: reviews.slice(0, 10).map((review) => ({
            '@type': 'Review',
            author: { '@type': 'Person', name: review.name },
            reviewRating: { '@type': 'Rating', ratingValue: review.rating, bestRating: 5 },
            datePublished: review.date,
            ...(review.title && { name: review.title }),
            reviewBody: review.body,
          })),
        }
      : {}),
  };
}

/**
 * Google stopped showing FAQ results for every site on 7 May 2026, so this does
 * not change how a page looks there. Kept because it is accurate and other
 * readers still use it. The questions are on the page for shoppers, not for this.
 */
export function faqJsonLd(faqs: { question: string; answer: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((faq) => ({
      '@type': 'Question',
      name: faq.question,
      acceptedAnswer: { '@type': 'Answer', text: faq.answer },
    })),
  };
}
