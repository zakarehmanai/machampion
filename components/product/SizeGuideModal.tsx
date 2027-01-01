'use client';

import { createPortal } from 'react-dom';
import Link from 'next/link';
import { CloseIcon } from '@/components/ui/Icons';
import { openSupport } from '@/lib/support/client';
import { useDialog } from '@/lib/useDialog';
import { whatsAppHref } from '@/lib/site';

interface Props {
  open: boolean;
  onClose: () => void;
  /** Name of the belt being looked at, so the question arrives with it. */
  productName?: string;
}

/*
 * Strap size only: plate thickness is a separate, priced choice in the Build
 * selector.
 *
 * There is no length column because the lengths are not confirmed by the
 * client. It used to print "TBC" in every row, on the one screen a customer
 * opens when they are worried about the fit. Asking for their measurement
 * answers the same question. Add lengths here once the workshop confirms them.
 */
const SIZES = [
  { name: 'Adult', note: 'The standard strap for a grown-up waist.' },
  { name: 'Kids', note: 'A shorter strap, made for children.' },
  { name: 'Mini', note: 'A small display belt for a shelf or desk. Not for wearing.' },
] as const;

/** How to measure for a strap, with a drawing and a way to ask. */
export default function SizeGuideModal({ open, onClose, productName }: Props) {
  const panel = useDialog(open, onClose);

  if (!open) return null;

  const question = `Hi, I need help with the strap size${productName ? ` for the ${productName}` : ''}. My waist measurement is: `;
  const whatsapp = whatsAppHref(question);

  // Drawn into <body>, so nothing on the product page can end up in front of it.
  return createPortal(
    <div className="fixed inset-0 z-[70] flex items-center justify-center p-4">
      <button
        type="button"
        aria-label="Close size guide"
        tabIndex={-1}
        onClick={onClose}
        className="absolute inset-0 bg-black/75 backdrop-blur-sm"
      />

      <div
        ref={panel}
        role="dialog"
        aria-modal="true"
        aria-labelledby="size-guide-title"
        className="border-plate relative max-h-[85vh] w-full max-w-lg overflow-y-auto rounded-plate bg-surface p-6"
      >
        <div className="mb-4 flex items-start justify-between gap-4">
          <h2 id="size-guide-title" className="text-2xl text-ink">
            Strap size guide
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close size guide"
            className="-mr-2 -mt-1 grid h-11 w-11 shrink-0 place-items-center text-ink hover:text-link"
          >
            <CloseIcon className="h-5 w-5" />
          </button>
        </div>

        <ol className="flex list-decimal flex-col gap-2 pl-5 text-base leading-relaxed text-muted marker:font-semibold marker:text-ink">
          <li>Put on the clothes you will wear the belt with.</li>
          <li>Run a tape measure around you where the belt will sit, just above the hips.</li>
          <li>Keep the tape loose. Plates do not bend, so a tight belt digs in.</li>
        </ol>

        {/* Colours come from theme tokens so the drawing works in both themes. */}
        <svg
          viewBox="0 0 400 96"
          className="my-5 w-full"
          role="img"
          aria-label="A belt laid flat. Strap length is measured from one end to the other."
        >
          <rect x="30" y="28" width="340" height="26" rx="4" fill="var(--color-primary)" stroke="var(--color-line)" />
          <path
            d="M150 16h100a8 8 0 0 1 8 8v34a8 8 0 0 1-8 8H150a8 8 0 0 1-8-8V24a8 8 0 0 1 8-8Z"
            fill="var(--color-gold)"
            stroke="var(--color-gold-hi)"
          />
          {[52, 68, 332, 348].map((x) => (
            <circle key={x} cx={x} cy="41" r="3" fill="var(--color-gold-hi)" />
          ))}
          <path d="M30 76h340M30 71v10M370 71v10" stroke="var(--color-subtle)" strokeWidth="1" fill="none" />
          <text x="200" y="92" textAnchor="middle" fill="var(--color-muted)" fontSize="12">
            Strap length, end to end
          </text>
        </svg>

        <dl className="border-t border-line">
          {SIZES.map((s) => (
            <div key={s.name} className="flex gap-4 border-b border-line/60 py-2.5 text-sm leading-relaxed">
              <dt className="w-14 shrink-0 font-semibold text-ink">{s.name}</dt>
              <dd className="text-muted">{s.note}</dd>
            </div>
          ))}
        </dl>

        <p className="mt-5 text-base leading-relaxed text-muted">
          Not sure which one you need? Send us your measurement before you order and we will tell you
          what fits.
        </p>
        <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-3">
          <button
            type="button"
            onClick={() => {
              onClose();
              openSupport({ topic: 'product', draft: question });
            }}
            className="min-h-11 rounded-plate bg-primary px-5 font-display text-sm uppercase tracking-wide text-on-primary hover:bg-primary-hover"
          >
            Ask in the chat
          </button>
          {whatsapp && (
            <a
              href={whatsapp}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 items-center text-sm font-semibold text-link hover:text-link-hover"
            >
              Ask on WhatsApp
            </a>
          )}
          <Link
            href="/blog/championship-belt-size-guide"
            className="inline-flex min-h-11 items-center text-sm font-semibold text-link hover:text-link-hover"
          >
            Read the full size guide
          </Link>
        </div>
      </div>
    </div>,
    document.body
  );
}
