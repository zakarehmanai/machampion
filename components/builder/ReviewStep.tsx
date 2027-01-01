'use client';

import { useState } from 'react';
import { describeBuild, guidePrice, type BuildState, type GuidePrices } from '@/lib/builder';
import { quoteLinks } from '@/lib/quote';
import { recordOrder } from '@/lib/recordOrder';
import { WhatsAppIcon } from '@/components/ui/Icons';
import GuidePrice from './GuidePrice';
import RequestFields, { EMPTY_DETAILS } from './RequestFields';
import type { useCustomRequest } from './useCustomRequest';

/** Which step each line of the summary is changed on. */
const STEP_OF: Record<string, number> = {
  Shape: 0,
  Build: 1,
  Finish: 1,
  Plates: 1,
  'Strap size': 2,
  Leather: 2,
  Stitching: 2,
  Artwork: 3,
  Nameplate: 3,
};

interface Props {
  build: BuildState;
  prices: GuidePrices;
  artwork: File | null;
  request: ReturnType<typeof useCustomRequest>;
  onEdit: (step: number) => void;
}

/**
 * Check everything, then send it.
 *
 * The design and its artwork go to the admin panel from here. Before, the only
 * ways to send were WhatsApp and the customer's own email program, and the
 * artwork went with neither of them.
 */
export default function ReviewStep({ build, prices, artwork, request, onEdit }: Props) {
  const [details, setDetails] = useState(EMPTY_DETAILS);
  const links = quoteLinks({
    build,
    guide: guidePrice(build.build, prices),
    name: details.name,
    email: details.email,
    country: details.country,
    quantity: details.quantity,
    neededBy: details.neededBy,
    notes: details.instructions,
  });

  /* Keeps a copy of a request that leaves through WhatsApp or email, in case it is never sent. */
  const log = (channel: 'whatsapp' | 'email') => {
    void recordOrder({
      kind: 'build',
      channel,
      buildSpec: { ...build, artwork: null, describedAs: describeBuild(build) },
      customerName: details.name,
      customerEmail: details.email,
      note: details.instructions,
    });
  };

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        void request.send(details, { build: JSON.stringify(build) }, artwork);
      }}
      className="flex flex-col gap-10"
    >
      <section aria-labelledby="check-design">
        <h2 id="check-design" className="text-2xl text-ink">Check your design</h2>
        <dl className="border-plate mt-4 rounded-plate bg-surface px-4 sm:px-5">
          {describeBuild(build).map(([label, value]) => (
            <div key={label} className="flex items-center gap-3 border-b border-line/60 py-1.5 text-sm last:border-0">
              <dt className="w-24 shrink-0 text-muted">{label}</dt>
              <dd className="min-w-0 flex-1 break-words font-semibold text-ink">{value}</dd>
              <dd>
                <button
                  type="button"
                  onClick={() => onEdit(STEP_OF[label] ?? 0)}
                  aria-label={`Change ${label.toLowerCase()}`}
                  className="min-h-10 px-2 text-sm font-semibold text-link hover:text-link-hover"
                >
                  Change
                </button>
              </dd>
            </div>
          ))}
        </dl>

        {build.artwork && !artwork && (
          <p className="mt-4 text-sm leading-relaxed text-link">
            {build.artwork.name} was attached on an earlier visit and is no longer here.{' '}
            <button type="button" onClick={() => onEdit(3)} className="font-semibold underline underline-offset-4">
              Attach it again
            </button>{' '}
            so it is sent with your request.
          </p>
        )}

        {/* On a desktop this sits beside the form all the time. */}
        <div className="border-plate mt-4 rounded-plate bg-surface p-5 lg:hidden">
          <GuidePrice build={build} prices={prices} />
        </div>
      </section>

      <section aria-labelledby="your-details">
        <h2 id="your-details" className="mb-5 text-2xl text-ink">Where should we send the price?</h2>
        <RequestFields
          value={details}
          onChange={setDetails}
          notesPlaceholder="Wording for the plates, colours, stones, or what the belt is for."
        />
      </section>

      <div>
        {request.error && (
          <p role="alert" className="mb-4 rounded-plate border border-primary/40 bg-primary/5 px-4 py-3 text-sm leading-relaxed text-ink">
            {request.error}
          </p>
        )}
        <button
          type="submit"
          disabled={request.busy}
          className="w-full rounded-plate bg-primary px-7 py-4 font-display text-base uppercase tracking-wide text-on-primary transition-colors hover:bg-primary-hover disabled:opacity-60"
        >
          {request.busy ? 'Sending…' : 'Ask for my price'}
        </button>
        <p className="mt-3 text-sm leading-relaxed text-muted">
          This is a request, not an order. You pay nothing until you have seen the price and approved
          the artwork.
        </p>

        {(links.whatsapp || links.email) && (
          <p className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-line pt-5 text-sm text-muted">
            Or send it another way:
            {links.whatsapp && (
              <a
                href={links.whatsapp}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => log('whatsapp')}
                className="inline-flex min-h-10 items-center gap-2 font-semibold text-link hover:text-link-hover"
              >
                <WhatsAppIcon className="h-4 w-4" />
                WhatsApp
              </a>
            )}
            {links.email && (
              <a
                href={links.email}
                onClick={() => log('email')}
                className="inline-flex min-h-10 items-center font-semibold text-link hover:text-link-hover"
              >
                Email
              </a>
            )}
          </p>
        )}
      </div>
    </form>
  );
}
