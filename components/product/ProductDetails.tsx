import Link from 'next/link';
import type { Product } from '@/lib/types';
import type { Review } from '@/lib/reviews';
import { specRows } from '@/lib/specs';
import { listText } from '@/lib/format';
import { site, fulfilmentFor, warrantyFor } from '@/lib/site';
import Prose from '@/components/ui/Prose';
import StarRating from '@/components/ui/StarRating';
import ReviewPhotos from './ReviewPhotos';
import CustomerGallery from './CustomerGallery';
import ReviewForm from './ReviewForm';

interface Props {
  product: Product;
  reviews: Review[];
}

const H2 = 'text-2xl text-ink sm:text-3xl';
const H3 = 'font-body text-base font-semibold text-ink';
const LINK = 'text-link underline decoration-link/35 underline-offset-4 hover:decoration-link';

/**
 * Everything below the buy box: description, specifications, delivery,
 * warranty and reviews.
 *
 * These used to be five tabs. Four of them started hidden, and on a phone the
 * row of tabs ran off the side of the screen, so the delivery time and the
 * warranty, the two answers a first-time buyer needs, were easy to miss. They
 * are now plain sections, drawn on the server.
 */
export default function ProductDetails({ product, reviews }: Props) {
  const rows = specRows(product);
  const fulfilment = fulfilmentFor(product);
  const warranty = warrantyFor(product);
  const average =
    reviews.length > 0 ? reviews.reduce((s, r) => s + r.rating, 0) / reviews.length : null;

  return (
    <div className="flex flex-col gap-16">
      <div className="grid gap-12 border-t border-line pt-12 lg:grid-cols-2 lg:gap-16">
        <section aria-labelledby="about-belt">
          <h2 id="about-belt" className={H2}>About this belt</h2>
          <Prose text={product.description} className="mt-6 max-w-xl text-base leading-relaxed text-muted" />
        </section>

        <section aria-labelledby="specs">
          <h2 id="specs" className={H2}>Specifications</h2>
          <table className="mt-5 w-full text-left text-sm">
            <caption className="sr-only">Specifications for {product.name}</caption>
            <tbody>
              {rows.map(([label, value]) => (
                <tr key={label} className="border-b border-line/70">
                  <th scope="row" className="w-[42%] py-3 pr-4 align-top font-semibold text-ink">
                    {label}
                  </th>
                  <td className="py-3 align-top text-muted">{value}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      </div>

      <section aria-labelledby="delivery" className="border-t border-line pt-12">
        <h2 id="delivery" className={H2}>Delivery and warranty</h2>
        <div className="mt-7 grid gap-5 lg:grid-cols-3">
          <div className="border-plate rounded-plate bg-surface p-6">
            <h3 className={H3}>When it will arrive</h3>
            <p className="mt-3 text-sm leading-relaxed text-muted">
              We process the order in <strong className="text-ink">{fulfilment.processingTime}</strong>.
              Delivery takes <strong className="text-ink">{fulfilment.shippingTime}</strong>.
            </p>
            <p className="mt-3 text-sm leading-relaxed text-muted">
              Need it for a date?{' '}
              <Link href="/contact" className={LINK}>Ask us first</Link> and we will tell you whether
              we can make it.
            </p>
          </div>

          <div className="border-plate rounded-plate bg-surface p-6">
            <h3 className={H3}>What delivery costs</h3>
            <p className="mt-3 text-sm leading-relaxed text-muted">
              Free to the {listText(site.shipping.freeTo)}.
              {site.shipping.worldwide &&
                ' We ship to other countries too, and quote that delivery with your order.'}
            </p>
            <p className="mt-3 text-sm leading-relaxed text-muted">
              For returns, read the <Link href="/policies/refund" className={LINK}>refund policy</Link>.
              Engraved and made-to-order belts are treated differently from stock items.
            </p>
          </div>

          <div className="border-plate rounded-plate bg-surface p-6">
            <h3 className={H3}>{warranty.available ? 'If something is wrong' : 'Warranty'}</h3>
            {warranty.available ? (
              <>
                <p className="mt-3 text-sm leading-relaxed text-muted">{warranty.description}</p>
                {warranty.duration && (
                  <p className="mt-3 text-sm text-muted">Warranty period: {warranty.duration}.</p>
                )}
              </>
            ) : (
              <p className="mt-3 text-sm leading-relaxed text-muted">
                This belt is not covered by our standard warranty. The refund policy explains what
                applies.
              </p>
            )}
          </div>
        </div>
      </section>

      <section aria-labelledby="reviews" className="border-t border-line pt-12">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <h2 id="reviews" className={H2}>Reviews</h2>
          {average !== null && (
            <div className="flex items-center gap-3">
              <span className="font-display text-3xl text-plated">{average.toFixed(1)}</span>
              <div>
                <StarRating rating={average} size="md" />
                <p className="mt-1 text-xs text-muted">
                  {reviews.length} {reviews.length === 1 ? 'review' : 'reviews'}
                </p>
              </div>
            </div>
          )}
        </div>

        <div className="mt-7">
          <CustomerGallery
            photos={reviews.flatMap((r) => r.photos.map((url) => ({ url, author: r.name })))}
          />

          {reviews.length === 0 ? (
            <p className="max-w-2xl text-base leading-relaxed text-muted">
              No reviews for this belt yet. If you have one, tell other buyers what you think of it.
              We read every review before it appears, and mark it “Verified buyer” when we can match
              it to an order.
            </p>
          ) : (
            <ul className="flex max-w-3xl flex-col gap-6">
              {reviews.map((review) => (
                <li key={review.id} className="border-b border-line/60 pb-6 last:border-0">
                  <StarRating rating={review.rating} size="md" />
                  {review.title && <h3 className={`mt-3 ${H3} normal-case`}>{review.title}</h3>}
                  <p className="mt-2 text-sm leading-relaxed text-muted">{review.body}</p>
                  <ReviewPhotos photos={review.photos} authorName={review.name} />
                  <p className="mt-3 text-xs text-subtle">
                    {review.name}
                    {review.verified && ' · Verified buyer'}
                    {review.date &&
                      ` · ${new Date(review.date).toLocaleDateString('en-GB', {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric',
                      })}`}
                  </p>
                </li>
              ))}
            </ul>
          )}

          <div className="mt-8">
            <ReviewForm productName={product.name} productSlug={product.slug} />
          </div>
        </div>
      </section>
    </div>
  );
}
