import type { Metadata } from 'next';
import Link from 'next/link';
import { seoFor } from '@/lib/seoMeta';
import PageShell from '@/components/ui/PageShell';
import Button from '@/components/ui/Button';
import StarRating from '@/components/ui/StarRating';
import EmptyState from '@/components/ui/EmptyState';
import ReviewPhotos from '@/components/product/ReviewPhotos';
import { getReviews, getAggregateRating } from '@/lib/reviews';
import { getShopProducts } from '@/lib/products';
import { ALL_BELTS_SLUG } from '@/lib/tiers';

/*
 * Reviews are approved in the admin panel, which refreshes this page straight
 * away; this is the fallback.
 */
export const revalidate = 300;

export const metadata: Metadata = { ...seoFor('/reviews')! };

/**
 * This page used to carry an overall star rating for the business as structured
 * data. Google does not accept a company's ratings of itself published on its
 * own site, so it earned nothing and risked a penalty. Each product page still
 * carries the rating for that one belt, which is allowed.
 */
export default async function ReviewsPage() {
  const [reviews, aggregate, products] = await Promise.all([
    getReviews(),
    getAggregateRating(),
    getShopProducts(),
  ]);
  const belts = new Map(products.map((p) => [p.slug, p.name]));

  return (
    <PageShell
      path="/reviews"
      name="Reviews"
      title="Customer reviews"
      intro={
        aggregate
          ? `Rated ${aggregate.value} out of 5 from ${aggregate.count} ${
              aggregate.count === 1 ? 'review' : 'reviews'
            }. We read each review before it appears, and mark it “Verified buyer” when we can match it to an order.`
          : 'What customers say about the belts they received.'
      }
    >
      {reviews.length === 0 ? (
        <EmptyState
          title="No reviews yet"
          body="Bought a belt from us? Open its page and tell other buyers what you think of it."
        />
      ) : (
        <ul className="grid gap-6 md:grid-cols-2">
          {reviews.map((review) => {
            const belt = review.productSlug ? belts.get(review.productSlug) : undefined;
            return (
              <li key={review.id}>
                <figure className="border-plate flex h-full flex-col rounded-plate bg-surface p-6">
                  <StarRating rating={review.rating} size="md" />
                  <blockquote className="mt-4 flex-1">
                    {review.title && <p className="text-base font-semibold text-ink">{review.title}</p>}
                    <p className="mt-2 text-base leading-relaxed text-muted">{review.body}</p>
                  </blockquote>
                  <ReviewPhotos photos={review.photos} authorName={review.name} />
                  <figcaption className="mt-5 border-t border-line pt-4 text-sm text-muted">
                    <span className="font-semibold text-ink">{review.name}</span>
                    {review.location && `, ${review.location}`}
                    {review.verified && ' · Verified buyer'}
                    {' · '}
                    <time dateTime={review.date}>
                      {new Date(review.date).toLocaleDateString('en-GB', { month: 'short', year: 'numeric' })}
                    </time>
                    {belt && (
                      <Link
                        href={`/products/${review.productSlug}`}
                        className="mt-1.5 block text-link underline decoration-link/35 underline-offset-4 hover:decoration-link"
                      >
                        {belt}
                      </Link>
                    )}
                  </figcaption>
                </figure>
              </li>
            );
          })}
        </ul>
      )}

      <div className="mt-14 border-t border-line pt-10">
        <h2 className="text-2xl text-ink">Have one of our belts?</h2>
        <p className="mt-3 max-w-2xl text-base leading-relaxed text-muted">
          Open the page of the belt you bought and press “Write a review”. You can add photos.
        </p>
        <div className="mt-6">
          <Button href={`/collections/${ALL_BELTS_SLUG}`} variant="secondary" size="lg">Find your belt</Button>
        </div>
      </div>
    </PageShell>
  );
}
