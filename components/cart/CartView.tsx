'use client';

import Image from 'next/image';
import Link from 'next/link';
import { MAX_QUANTITY, useCart, selectSubtotal } from '@/lib/cart';
import { cartMessage, recordCart } from '@/lib/cartHandoff';
import { formatPrice, listText } from '@/lib/format';
import { useHydrated } from '@/lib/useHydrated';
import { site, whatsAppHref } from '@/lib/site';
import { openSupport } from '@/lib/support/client';
import EmptyState from '@/components/ui/EmptyState';
import PayPalCheckout from './PayPalCheckout';
import ManualPayment from './ManualPayment';
import { WhatsAppIcon } from '@/components/ui/Icons';

export default function CartView({ paypalClientId }: { paypalClientId: string | null }) {
  const items = useCart((s) => s.items);
  const notes = useCart((s) => s.notes);
  const setNotes = useCart((s) => s.setNotes);
  const setQuantity = useCart((s) => s.setQuantity);
  const removeItem = useCart((s) => s.removeItem);
  const subtotal = useCart(selectSubtotal);
  const hydrated = useHydrated();

  if (!hydrated) {
    return <div className="h-64" aria-busy="true" aria-label="Loading your cart" />;
  }

  if (items.length === 0) {
    return (
      <EmptyState
        title="Your cart is empty"
        body="Choose a belt from the shop, or design your own and we will send you a price."
        ctaLabel="Browse all belts"
        ctaHref="/collections/all-championship-belts"
        altLabel="Design your own"
        altHref="/build"
      />
    );
  }

  const wa = whatsAppHref(cartMessage(items, notes, subtotal));

  /** The belts can be paid for right here, at the price shown. */
  const paysHere = Boolean(
    paypalClientId || site.paypalManual.email || site.cryptoWallets.length > 0
  );

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-10 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] lg:gap-16">
      <ul>
        {items.map((item) => (
          <li key={item.key} className="flex gap-4 border-b border-line py-6 first:pt-0 sm:gap-5">
            {item.image && (
              <Link
                href={`/products/${item.slug}`}
                className="relative h-20 w-20 shrink-0 overflow-hidden rounded-plate bg-surface sm:h-28 sm:w-28"
              >
                <Image src={item.image} alt={item.imageAlt} fill sizes="112px" className="object-cover" />
              </Link>
            )}

            <div className="min-w-0 flex-1">
              <div className="flex items-start justify-between gap-4">
                <Link
                  href={`/products/${item.slug}`}
                  className="font-body text-base font-semibold text-ink hover:text-link"
                >
                  {item.name}
                </Link>
                <span className="shrink-0 font-body text-base font-semibold tabular-nums text-ink">
                  {formatPrice(item.unitPrice * item.quantity, item.currency)}
                </span>
              </div>

              <ul className="mt-1.5 text-2xs leading-relaxed text-muted">
                {item.specLines.map((line) => (
                  <li key={line}>{line}</li>
                ))}
              </ul>

              <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2">
                <div className="inline-flex items-center rounded-plate border border-subtle/25">
                  <button
                    type="button"
                    onClick={() => setQuantity(item.key, item.quantity - 1)}
                    aria-label={`Decrease quantity of ${item.name}`}
                    className="grid h-9 w-9 place-items-center text-ink hover:text-link"
                  >
                    −
                  </button>
                  <span className="w-9 text-center font-body text-sm tabular-nums text-ink">
                    {item.quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() => setQuantity(item.key, item.quantity + 1)}
                    disabled={item.quantity >= MAX_QUANTITY}
                    aria-label={`Increase quantity of ${item.name}`}
                    className="grid h-9 w-9 place-items-center text-ink hover:text-link disabled:opacity-30"
                  >
                    +
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => removeItem(item.key)}
                  className="text-2xs uppercase tracking-[0.14em] text-subtle hover:text-link"
                >
                  Remove
                </button>
              </div>
            </div>
          </li>
        ))}
      </ul>

      <aside className="lg:sticky lg:top-24 lg:self-start">
        <div className="border-plate rounded-plate bg-surface p-4 sm:p-6">
          <h2 className="font-display text-lg uppercase tracking-wide text-ink">Summary</h2>

          <label htmlFor="cart-page-notes" className="mb-2 mt-6 block font-body text-2xs font-semibold uppercase tracking-[0.2em] text-subtle">
            Order notes
          </label>
          <textarea
            id="cart-page-notes"
            rows={3}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Deadline, engraving details, anything else…"
            className="w-full rounded-plate border border-subtle/25 bg-canvas px-3 py-2.5 font-body text-sm text-ink placeholder:text-subtle/60 focus:border-primary focus:outline-none"
          />

          <div className="mt-6 flex items-baseline justify-between border-t border-line pt-5">
            <span className="font-body text-2xs uppercase tracking-[0.18em] text-subtle">
              Subtotal
            </span>
            <span className="font-display text-3xl text-plated">{formatPrice(subtotal)}</span>
          </div>
          <p className="mt-2 text-2xs leading-relaxed text-muted">
            {paysHere ? (
              <>
                Prices are in US dollars. Delivery to the {listText(site.shipping.freeTo)} is free.
                For any other country,{' '}
                <button
                  type="button"
                  onClick={() =>
                    openSupport({
                      topic: 'other',
                      draft: `How much is delivery for this order?\n${items
                        .map((i) => `${i.quantity} × ${i.name}`)
                        .join('\n')}\nMy country is: `,
                    })
                  }
                  className="font-semibold text-link underline-offset-2 hover:underline"
                >
                  ask us for the delivery cost
                </button>{' '}
                before you pay.
              </>
            ) : (
              'Shipping and your final price are confirmed on a written quote. Nothing is charged through this website.'
            )}
          </p>

          {paypalClientId && (
            <div className="mt-6">
              <PayPalCheckout clientId={paypalClientId} />
            </div>
          )}

          {/* Manual routes: the customer pays outside the site and proves it. */}
          {site.paypalManual.email && !paypalClientId && (
            <div className="mt-4">
              <ManualPayment method="paypal" paypalEmail={site.paypalManual.email} />
            </div>
          )}

          {site.cryptoWallets.length > 0 && (
            <div className="mt-4">
              <ManualPayment method="crypto" wallets={site.cryptoWallets} />
            </div>
          )}

          {paysHere && (
            <p className="mt-4 text-center text-2xs uppercase tracking-[0.14em] text-subtle">
              or
            </p>
          )}

          <div className="mt-6 flex flex-col gap-2.5">
            {wa ? (
              <a
                href={wa}
                onClick={() => recordCart(items, notes, 'whatsapp')}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex w-full items-center justify-center gap-2.5 rounded-plate bg-primary px-6 py-3.5 font-display text-sm uppercase tracking-wide text-on-primary hover:bg-primary-hover"
              >
                <WhatsAppIcon className="h-5 w-5" />
                Checkout on WhatsApp
              </a>
            ) : (
              <Link
                href="/contact"
                className="inline-flex w-full items-center justify-center rounded-plate bg-primary px-6 py-3.5 font-display text-sm uppercase tracking-wide text-on-primary hover:bg-primary-hover"
              >
                Request a quote
              </Link>
            )}
          </div>

        </div>
      </aside>
    </div>
  );
}
