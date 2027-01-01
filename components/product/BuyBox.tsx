'use client';

import { useMemo, useRef, useState } from 'react';
import type { BuyableProduct } from '@/lib/buyable';
import { formatPrice, listText } from '@/lib/format';
import {
  computePrice,
  defaultSelection,
  describeSelection,
  getEngravingConfig,
  getVariantGroups,
  optionsChangePrice,
} from '@/lib/variants';
import { MAX_QUANTITY, useCart } from '@/lib/cart';
import { resolvePrice, getVariants, defaultVariant } from '@/lib/pricing';
import { site, whatsAppHref } from '@/lib/site';
import { recordOrder } from '@/lib/recordOrder';
import PriceDisplay from './PriceDisplay';
import ProductVariantPicker from './ProductVariantPicker';
import VariantSelector from './VariantSelector';
import SizeGuideModal from './SizeGuideModal';
import StickyBuyBar from './StickyBuyBar';
import TrustBlock from './TrustBlock';
import { WhatsAppIcon } from '@/components/ui/Icons';

/** Keeps quantity a whole number from 1 up to the stock, or to the most a cart can hold. */
function clampQty(value: number, max: number | null): number {
  return Math.min(Math.max(1, Math.floor(value)), max ?? MAX_QUANTITY, MAX_QUANTITY);
}

export default function BuyBox({ product }: { product: BuyableProduct }) {
  const groups = getVariantGroups();
  const engravingCfg = getEngravingConfig();

  const productVariants = getVariants(product);
  const [variantId, setVariantId] = useState(() => defaultVariant(product)?.id ?? null);
  const [selection, setSelection] = useState(() => defaultSelection());
  const [engraving, setEngraving] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [sizeGuideOpen, setSizeGuideOpen] = useState(false);
  const [added, setAdded] = useState(false);
  /** The real Add to cart area; the phone bar watches it. */
  const actionsRef = useRef<HTMLDivElement>(null);

  const addItem = useCart((s) => s.addItem);
  const openCart = useCart((s) => s.openCart);

  /*
   * All pricing goes through lib/pricing.ts, so a selected variant's price
   * overrides the product's. Recomputing on variantId is what makes the figure
   * update instantly, with no reload.
   */
  const resolved = useMemo(() => resolvePrice(product, variantId), [product, variantId]);

  const variantPrice = resolved.current;
  const unitPrice = useMemo(
    () => computePrice(variantPrice, selection, engraving),
    [variantPrice, selection, engraving]
  );

  const specLines = useMemo(() => {
    const lines = describeSelection(selection, engraving);
    if (resolved.variant) {
      lines.unshift(`${product.variantLabel ?? 'Build'}: ${resolved.variant.name}`);
    }
    return lines;
  }, [selection, engraving, resolved.variant, product.variantLabel]);

  const maxQty = resolved.variant?.stock ?? null;
  const soldOut = resolved.variant ? !resolved.variant.inStock : !product.inStock;

  /* Displayed price includes any option modifiers, so rebuild the shape
     PriceDisplay expects rather than showing a stale variant-only figure. */
  const displayPrice = {
    ...resolved,
    current: unitPrice,
    discountPercent:
      resolved.original !== null && resolved.original > unitPrice
        ? Math.round(((resolved.original - unitPrice) / resolved.original) * 100)
        : null,
  };

  const handleAdd = () => {
    addItem(
      {
        productId: product.id,
        slug: product.slug,
        name: product.name,
        image: product.photo?.src ?? '',
        imageAlt: product.photo?.alt ?? product.name,
        unitPrice,
        currency: product.currency,
        /*
         * The chosen build has to go INTO the selection, not just into the
         * spec lines. Two things depend on it:
         *
         *  - Checkout recomputes every price from the catalogue by variant id.
         *    Without it the server cannot price a build-priced belt at all and
         *    drops the line — which read as "Your cart is empty".
         *  - makeCartKey is derived from the selection, so without it 4mm CNC
         *    and 6mm CNC of the same belt collapse into one line at whichever
         *    price was added first.
         */
        selection: resolved.variant
          ? { ...selection, variant: resolved.variant.id }
          : selection,
        engraving,
        specLines,
      },
      quantity
    );
    setAdded(true);
    window.setTimeout(() => setAdded(false), 2200);

    // The cart opening is the confirmation. A pop-up message on top of it used
    // to cover the Checkout button for four seconds.
    openCart();
  };

  const waMessage = [
    `Hi, I'd like to order the ${product.name}.`,
    ...specLines,
    `Quantity: ${quantity}`,
    `Listed total: ${formatPrice(unitPrice * quantity, product.currency)}`,
  ].join('\n');
  const waHref = whatsAppHref(waMessage);

  return (
    <div>
      {/* Live price — announced so the change is not silent to screen readers */}
      <div aria-live="polite">
        <PriceDisplay price={displayPrice} size="lg" />
      </div>
      {site.shipping.freeTo.length > 0 && (
        <p className="mt-2 text-sm text-muted">
          {/* A bare "$" means a different currency in Canada and Australia. */}
          {product.currency === 'USD' && 'Price in US dollars. '}
          Free shipping to the {listText(site.shipping.freeTo)}.{' '}
          {/* Its own line on a large screen. All on one it only just fits, and the page moved when the font loaded. */}
          <span className="lg:block">Ready to ship in {site.fulfilment.processingTime}.</span>
        </p>
      )}

      {/* Priced variants drive the figure above */}
      {productVariants.length > 0 && (
        <div className="mt-7">
          <ProductVariantPicker
            label={product.variantLabel ?? 'Build'}
            variants={productVariants}
            value={variantId}
            currency={product.currency}
            onChange={setVariantId}
          />
        </div>
      )}

      {!optionsChangePrice() && (
        <p className="mt-3 text-sm leading-relaxed text-muted">
          Strap size, leather colour and engraving are included in this price.
        </p>
      )}

      {/* Variants */}
      <div className="mt-8 flex flex-col gap-7">
        {groups.map((group) => (
          <div key={group.id}>
            {group.id === 'size' && (
              <button
                type="button"
                onClick={() => setSizeGuideOpen(true)}
                className="float-right text-sm font-semibold text-link underline-offset-4 hover:text-link-hover hover:underline"
              >
                Size guide
              </button>
            )}
            <VariantSelector
              group={group}
              photo={group.id === 'leatherColour' ? product.photo?.src : undefined}
              value={selection[group.id] ?? ''}
              onChange={(optionId) =>
                setSelection((prev) => ({ ...prev, [group.id]: optionId }))
              }
            />
          </div>
        ))}

        {/* Engraving */}
        <div>
          <label
            htmlFor="engraving"
            className="mb-3 block font-body text-2xs font-semibold uppercase tracking-[0.2em] text-subtle"
          >
            {engravingCfg.label}
          </label>
          <input
            id="engraving"
            type="text"
            value={engraving}
            maxLength={engravingCfg.maxLength}
            onChange={(e) => setEngraving(e.target.value)}
            placeholder="Name or text"
            className="w-full rounded-plate border border-subtle/25 bg-canvas px-4 py-3 font-body text-sm text-ink placeholder:text-subtle/60 focus:border-primary focus:outline-none"
          />
          <div className="mt-2 flex justify-between gap-4">
            <span className="text-2xs text-muted">{engravingCfg.hint}</span>
            <span aria-live="polite" className="shrink-0 text-2xs tabular-nums text-subtle">
              {engraving.length}/{engravingCfg.maxLength}
            </span>
          </div>
        </div>

        {/* Quantity */}
        <div>
          <label
            htmlFor="quantity"
            className="mb-3 block font-body text-2xs font-semibold uppercase tracking-[0.2em] text-subtle"
          >
            Quantity
          </label>
          <div className="inline-flex items-center rounded-plate border border-subtle/25">
            <button
              type="button"
              onClick={() => setQuantity((q) => Math.max(1, q - 1))}
              aria-label="Decrease quantity"
              className="grid h-11 w-11 place-items-center text-ink hover:text-link"
            >
              −
            </button>
            <input
              id="quantity"
              type="number"
              min={1}
              max={Math.min(maxQty ?? MAX_QUANTITY, MAX_QUANTITY)}
              value={quantity}
              // Selected on focus, so typing replaces the 1 instead of adding to it.
              onFocus={(e) => e.target.select()}
              onChange={(e) =>
                setQuantity(
                  clampQty(Math.max(1, Number(e.target.value) || 1), maxQty)
                )
              }
              className="h-11 w-14 border-x border-subtle/25 bg-transparent text-center font-body text-sm tabular-nums text-ink focus:outline-none"
            />
            <button
              type="button"
              onClick={() => setQuantity((q) => clampQty(q + 1, maxQty))}
              disabled={quantity >= Math.min(maxQty ?? MAX_QUANTITY, MAX_QUANTITY)}
              aria-label="Increase quantity"
              className="grid h-11 w-11 place-items-center text-ink disabled:opacity-30 hover:text-link"
            >
              +
            </button>
          </div>
          {maxQty !== null && (
            <p className="mt-2 text-2xs text-muted">{maxQty} in stock</p>
          )}
        </div>
      </div>

      {/* Actions */}
      <div ref={actionsRef} className="mt-8 flex flex-col gap-3">
        <button
          type="button"
          onClick={handleAdd}
          disabled={soldOut}
          className="bg-primary plate-sheen w-full rounded-plate px-7 py-4 font-display text-base uppercase tracking-wide text-on-primary transition-colors hover:bg-primary-hover disabled:opacity-40"
        >
          {soldOut ? 'Sold out' : added ? 'Added to cart' : 'Add to cart'}
        </button>

        {waHref ? (
          <a
            href={waHref}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() =>
              void recordOrder({
                kind: 'product',
                items: [
                  {
                    slug: product.slug,
                    variantId: resolved.variant?.id ?? null,
                    quantity,
                    specLines,
                  },
                ],
              })
            }
            className="inline-flex w-full items-center justify-center gap-2.5 rounded-plate border border-subtle/40 px-7 py-4 font-display text-base uppercase tracking-wide text-ink transition-colors hover:border-primary hover:text-link-hover"
          >
            <WhatsAppIcon className="h-5 w-5" />
            Buy on WhatsApp
          </a>
        ) : (
          /* No number supplied yet — never render a dead WhatsApp button. */
          <a
            href="/contact"
            className="inline-flex w-full items-center justify-center gap-2.5 rounded-plate border border-subtle/40 px-7 py-4 font-display text-base uppercase tracking-wide text-ink transition-colors hover:border-primary hover:text-link-hover"
          >
            Enquire about this belt
          </a>
        )}
      </div>

      <p aria-live="polite" className="sr-only">
        {added ? `${product.name} added to cart` : ''}
      </p>

      <TrustBlock productName={product.name} />

      <StickyBuyBar
        targetRef={actionsRef}
        buildName={resolved.variant?.name ?? null}
        price={formatPrice(unitPrice, product.currency)}
        soldOut={soldOut}
        added={added}
        onAdd={handleAdd}
      />

      <SizeGuideModal
        open={sizeGuideOpen}
        onClose={() => setSizeGuideOpen(false)}
        productName={product.name}
      />
    </div>
  );
}
