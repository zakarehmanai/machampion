import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getProductBySlug, getShopProducts, getRelatedProducts } from '@/lib/products';
import { getReviewsForProduct } from '@/lib/reviews';
import { toCard } from '@/lib/card';
import { toBuyable } from '@/lib/buyable';
import { productDescription, productTitle, shelvesFor } from '@/lib/productSeo';
import { pageMeta } from '@/lib/seoMeta';
import { productJsonLd } from '@/lib/seo';
import ProductGallery from '@/components/product/ProductGallery';
import BuyBox from '@/components/product/BuyBox';
import ProductDetails from '@/components/product/ProductDetails';
import ProductCard from '@/components/product/ProductCard';
import WishlistButton from '@/components/product/WishlistButton';
import RecordView from '@/components/product/RecordView';
import RecentlyViewedRail from '@/components/product/RecentlyViewedRail';
import Breadcrumbs from '@/components/ui/Breadcrumbs';
import SectionHeading from '@/components/ui/SectionHeading';
import JsonLd from '@/components/seo/JsonLd';

interface Params {
  params: Promise<{ slug: string }>;
}

/*
 * Rebuilt at most every 5 minutes. Product data is static, but reviews come
 * from Postgres — without this, a review you approve would not appear until
 * the next deploy.
 */
export const revalidate = 300;

/**
 * Only shop-visible products get a route. Anything scoped to the custom
 * gallery 404s here rather than leaking a purchasable-looking page.
 */
export async function generateStaticParams() {
  const products = await getShopProducts();
  return products.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) return { title: 'Belt not found' };

  const image = product.images[0];
  return pageMeta({
    title: productTitle(product),
    description: productDescription(product),
    path: `/products/${slug}`,
    image: image ? { url: image.src, alt: image.alt } : undefined,
  });
}

export default async function ProductPage({ params }: Params) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) notFound();

  const [reviews, related, shelves] = await Promise.all([
    getReviewsForProduct(slug),
    getRelatedProducts(product),
    shelvesFor(product),
  ]);

  return (
    <div className="mx-auto max-w-7xl px-4 pb-14 pt-6 sm:px-6 sm:pt-8">
      <Breadcrumbs
        className="mb-6"
        crumbs={[
          { name: 'Home', path: '/' },
          shelves[0]!,
          { name: product.name, path: `/products/${product.slug}` },
        ]}
      />

      {/* items-start keeps the gallery in view beside the longer buy column. The
          columns are minmax(0, …) because the strip of small photos scrolls
          sideways: with a plain column it stretches the page past a phone screen. */}
      <div className="grid grid-cols-[minmax(0,1fr)] gap-8 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] lg:items-start lg:gap-14">
        <div className="lg:sticky lg:top-20">
          <ProductGallery images={product.images} productName={product.name} />
        </div>

        <div>
          <h1 className="text-3xl text-ink sm:text-4xl">{product.name}</h1>
          <p className="mt-4 max-w-lg text-base leading-relaxed text-muted">
            {product.shortDescription}
          </p>

          <div className="mt-4">
            <WishlistButton slug={product.slug} name={product.name} variant="inline" />
          </div>

          <div className="mt-7">
            <BuyBox product={toBuyable(product)} />
          </div>
        </div>
      </div>

      <div className="mt-16">
        <ProductDetails product={product} reviews={reviews} />
      </div>

      {related.length > 0 && (
        <section aria-labelledby="related-title" className="mt-16 border-t border-line pt-14">
          <SectionHeading eyebrow="More belts" title="You might also like" titleId="related-title" />
          <div className="mt-10 grid grid-cols-2 gap-x-4 gap-y-8 sm:gap-x-5 sm:gap-y-10 lg:grid-cols-4">
            {related.map((p) => (
              <ProductCard key={p.id} product={toCard(p)} />
            ))}
          </div>

          <ul className="mt-10 flex flex-wrap gap-2.5">
            {[...shelves, { name: 'Have a belt made to your design', path: '/custom' }].map((shelf) => (
              <li key={shelf.path}>
                <Link
                  href={shelf.path}
                  className="border-plate inline-block rounded-plate bg-surface px-4 py-2.5 text-sm text-ink transition-colors hover:border-primary hover:text-link"
                >
                  {shelf.name}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      <RecentlyViewedRail excludeSlug={slug} />

      {/* Client island: writes this slug to the recently-viewed list. */}
      <RecordView slug={slug} />

      {/*
        aggregateRating is passed only when this product has real reviews.
        With none, the property is omitted entirely rather than sent as zero —
        Google issues manual actions for ratings that do not match the page.
      */}
      <JsonLd
        data={productJsonLd({
          product,
          rating:
            reviews.length > 0
              ? {
                  value:
                    Math.round(
                      (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length) * 10
                    ) / 10,
                  count: reviews.length,
                }
              : null,
          reviews,
        })}
      />
    </div>
  );
}
