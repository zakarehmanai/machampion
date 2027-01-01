'use client';

import { useState } from 'react';
import { CUSTOM_ORDER_GROUPS, allowedValues } from '@/lib/customOrder';
import ArtworkUpload from './ArtworkUpload';
import RequestFields, { EMPTY_DETAILS } from './RequestFields';
import RequestSent from './RequestSent';
import { useCustomRequest } from './useCustomRequest';

/**
 * Send us your design and specs, and we quote it.
 *
 * For someone who already has a picture of what they want. No price is shown:
 * a one-off belt is priced by a person.
 */
export default function CustomOrderForm() {
  const [choice, setChoice] = useState<Record<string, string>>({});
  const [details, setDetails] = useState(EMPTY_DETAILS);
  const [design, setDesign] = useState<{ file: File; previewUrl?: string } | null>(null);
  const request = useCustomRequest();

  if (request.sent) {
    return (
      <RequestSent
        sent={request.sent}
        onRestart={() => {
          setChoice({});
          setDetails(EMPTY_DETAILS);
          setDesign(null);
          request.reset();
        }}
      />
    );
  }

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        void request.send(details, choice, design?.file ?? null);
      }}
      className="flex max-w-3xl flex-col gap-10"
    >
      <section aria-labelledby="form-design">
        <h2 id="form-design" className="text-2xl text-ink">Your design</h2>
        <p className="mb-4 mt-2 text-base leading-relaxed text-muted">
          A logo, a sketch on paper or a photo. You can also leave this empty and describe the belt below.
        </p>
        <ArtworkUpload
          value={design && { name: design.file.name, size: design.file.size, previewUrl: design.previewUrl }}
          onChange={(file, previewUrl) => setDesign(file && { file, previewUrl })}
        />
      </section>

      <section aria-labelledby="form-spec">
        <h2 id="form-spec" className="text-2xl text-ink">What you already know</h2>
        <p className="mt-2 text-base leading-relaxed text-muted">
          Skip anything you have not decided. We will suggest what suits the design.
        </p>
        <div className="mt-6 grid gap-7 sm:grid-cols-2">
          {CUSTOM_ORDER_GROUPS.map((group) => (
            <fieldset key={group.id} className="min-w-0">
              <legend className="mb-2.5 text-base font-semibold text-ink">{group.label}</legend>
              <div className="flex flex-wrap gap-2">
                {allowedValues(group).map((value) => {
                  const active = choice[group.id] === value;
                  return (
                    <button
                      key={value}
                      type="button"
                      aria-pressed={active}
                      // Pressing the chosen one again clears it, so a wrong tap is easy to undo.
                      onClick={() => setChoice((prev) => ({ ...prev, [group.id]: active ? '' : value }))}
                      className={`min-h-10 rounded-plate border px-3.5 py-2 text-sm transition-colors ${
                        active
                          ? 'border-primary bg-primary/5 font-semibold text-link ring-1 ring-primary'
                          : 'border-subtle/40 bg-surface text-ink hover:border-subtle'
                      }`}
                    >
                      {value}
                    </button>
                  );
                })}
              </div>
            </fieldset>
          ))}
        </div>
      </section>

      <section aria-labelledby="form-details">
        <h2 id="form-details" className="mb-5 text-2xl text-ink">Where should we send the price?</h2>
        <RequestFields
          value={details}
          onChange={setDetails}
          notesPlaceholder="What the belt is for, the wording for the plates, and the colours you want."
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
      </div>
    </form>
  );
}
