import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,

  /*
   * The guides are read from disk, also when a page refreshes itself later.
   * Vercel packs each route with only the files it can see that route using,
   * and it missed these for the sitemap. An hour after every deployment the
   * sitemap would have lost all guides, and no local test can show that.
   */
  outputFileTracingIncludes: { '/*': ['./content/blog/*.mdx'] },

  images: {
    /*
     * Vercel's image optimizer is METERED. Every product photo at every layout
     * width is a separate billed transformation, and this catalogue exhausted
     * the allowance. Once it runs out, /_next/image returns 402 and EVERY image
     * on the site disappears, including ones that were working yesterday.
     *
     * So images are prepared once instead of on every request:
     *  - lib/prepareImage.ts downscales an upload to 1600px in the browser.
     *  - scripts/shrink-originals.mjs did the same for photos in public/products.
     *  - scripts/build-thumbs.mjs makes the small copies used on cards and in
     *    gallery strips (see lib/thumbs.ts). Without those, a page of cards
     *    downloads full-size photos.
     * Serving the results as-is costs nothing and cannot run out.
     *
     * next/image is still worth keeping around this: it lazy-loads and it
     * reserves layout space, which is what actually prevents content shift.
     * Only the resizing and format conversion are skipped.
     *
     * If the account ever moves to a plan with enough transformations, delete
     * this one line to turn optimisation back on — nothing else depends on it.
     */
    unoptimized: true,

    // Kept so remote images still resolve if the line above is ever removed.
    remotePatterns: [
      {
        protocol: 'https',
        hostname: '*.public.blob.vercel-storage.com',
      },
    ],
    formats: ['image/avif', 'image/webp'],
  },

  async redirects() {
    return [
      // Photos that were stored as 2.5 MB and 8.8 MB PNG files and are now JPG.
      // Old orders, saved carts and search engines may still hold the old address.
      ...[
        'continental-crown-championship-belt-01-hero',
        'stacked-gold-heavyweight-championship-belt-02-full',
      ].map((name) => ({
        source: `/products/${name}.png`,
        destination: `/products/${name}.jpg`,
        permanent: true,
      })),
      // The share picture, for links that were posted before it became a file.
      { source: '/opengraph-image', destination: '/share-card.jpg', permanent: true },
    ];
  },

  async headers() {
    return [
      {
        /*
         * Standard protection for every page. Nobody can show the cart or the
         * admin panel inside their own page to steal clicks, the browser does
         * not guess file types, other sites learn our address but not the full
         * page link (an order link carries a key), and no script can ask for
         * the camera, microphone or location.
         */
        source: '/:path*',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
        ],
      },
      {
        /*
         * Product photos never change under the same name, so a returning
         * visitor should not download them again. Vercel's default asks the
         * browser to check every photo on every visit.
         *
         * This one also matches the small copies, and the last match wins, so
         * the rule for those has to come after it.
         */
        source: '/products/:file(.*\\.(?:jpg|jpeg|png|webp))',
        headers: [{ key: 'Cache-Control', value: 'public, max-age=2592000' }],
      },
      {
        source: '/products/:size(sm|xs)/:file*',
        headers: [{ key: 'Cache-Control', value: 'public, max-age=31536000, immutable' }],
      },
    ];
  },
};

export default nextConfig;
