import type { MetadataRoute } from 'next';
import { site } from '@/lib/site';

/**
 * /robots.txt
 *
 * Only the admin panel and the API are blocked from crawling.
 *
 * The cart, wishlist, search, account and order-tracking pages used to be
 * blocked here as well. That worked against us: each of them carries a
 * "noindex" tag, and a crawler that is not allowed to open a page never sees
 * the tag, so Google can still list the bare address if anything links to it.
 * Letting them be read is what keeps them out of the results.
 */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: '*', allow: '/', disallow: ['/admin', '/api/'] },
    sitemap: `${site.url}/sitemap.xml`,
  };
}
