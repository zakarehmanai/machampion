'use client';

import { useEffect, useRef } from 'react';
import { whatsAppHref } from '@/lib/site';
import { WhatsAppIcon } from '@/components/ui/Icons';
import type { SentRequest } from './useCustomRequest';

interface Props {
  sent: SentRequest;
  /** The design in words, so the customer keeps a record of what they asked for. */
  summary?: [string, string][];
  onRestart: () => void;
}

/** Shown in place of the form once a quote request is saved. */
export default function RequestSent({ sent, summary, onRestart }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const whatsapp = whatsAppHref(`Hi, I just sent a custom belt request. My reference is ${sent.reference}.`);

  // The form is long, so without this the message appears above the screen.
  useEffect(() => {
    ref.current?.focus({ preventScroll: true });
    ref.current?.scrollIntoView({ block: 'start', behavior: 'instant' });
  }, []);

  return (
    <div
      ref={ref}
      tabIndex={-1}
      role="status"
      className="border-plate max-w-3xl scroll-mt-24 rounded-plate bg-surface p-6 focus:outline-none sm:p-8"
    >
      <h2 className="text-3xl text-ink">We have your request</h2>
      <p className="mt-4 text-base leading-relaxed text-muted">
        Your reference is <strong className="text-ink">{sent.reference}</strong>. We will reply to{' '}
        <strong className="break-words text-ink">{sent.email}</strong> with a price. Nothing has been charged.
      </p>

      {!sent.artworkSaved && (
        <p className="mt-4 rounded-plate border border-primary/40 bg-primary/5 px-4 py-3 text-sm leading-relaxed text-ink">
          Your request is saved, but your file did not come through. Please send it to us on WhatsApp
          with your reference.
        </p>
      )}

      <h3 className="mt-7 font-body text-base font-semibold normal-case text-ink">What happens next</h3>
      <ol className="mt-3 flex list-decimal flex-col gap-1.5 pl-5 text-base leading-relaxed text-muted marker:font-semibold marker:text-ink">
        <li>We look at your design and send you a written price and a date.</li>
        <li>We draw the plates. You check the spelling, names and colours.</li>
        <li>Once you approve and pay, we make the belt.</li>
      </ol>

      {summary && (
        <dl className="mt-7 grid gap-x-8 border-t border-line pt-5 sm:grid-cols-2">
          {summary.map(([label, value]) => (
            <div key={label} className="flex justify-between gap-4 border-b border-line/60 py-2 text-sm">
              <dt className="text-muted">{label}</dt>
              <dd className="min-w-0 break-words text-right font-semibold text-ink">{value}</dd>
            </div>
          ))}
        </dl>
      )}

      <div className="mt-7 flex flex-col gap-3 sm:flex-row">
        {whatsapp && (
          <a
            href={whatsapp}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2.5 rounded-plate bg-primary px-6 py-3.5 font-display text-sm uppercase tracking-wide text-on-primary hover:bg-primary-hover"
          >
            <WhatsAppIcon className="h-5 w-5" />
            Follow up on WhatsApp
          </a>
        )}
        <button
          type="button"
          onClick={onRestart}
          className="rounded-plate border border-subtle/40 px-6 py-3.5 font-display text-sm uppercase tracking-wide text-ink hover:border-primary hover:text-link"
        >
          Start another design
        </button>
      </div>
    </div>
  );
}
