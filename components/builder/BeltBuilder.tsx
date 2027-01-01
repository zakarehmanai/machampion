'use client';

import { useEffect, useRef, useState } from 'react';
import {
  BUILD_SIZES,
  BUILDS,
  DEFAULT_BUILD,
  ENGRAVING_MAX,
  FINISHES,
  LEATHERS,
  PLATE_COUNTS,
  SILHOUETTES,
  STITCHES,
  clearBuild,
  describeBuild,
  guidePrice,
  loadBuild,
  saveBuild,
  type BuildState,
  type GuidePrices,
} from '@/lib/builder';
import { SILHOUETTE_PATHS } from './beltPaths';
import ArtworkUpload from './ArtworkUpload';
import BeltPreview, { PREVIEW_BOX } from './BeltPreview';
import GuidePrice, { GuidePriceLine } from './GuidePrice';
import OptionGrid from './OptionGrid';
import RequestSent from './RequestSent';
import ReviewStep from './ReviewStep';
import { useCustomRequest } from './useCustomRequest';

const STEPS = ['Shape', 'Plates', 'Strap', 'Artwork', 'Send'] as const;

const shapes = SILHOUETTES.map((s) => ({
  ...s,
  picture: (
    <svg viewBox="-130 -104 260 208" aria-hidden="true" className="mb-2.5 h-14 w-full sm:h-16">
      <path d={SILHOUETTE_PATHS[s.id]} className="fill-gold/25 stroke-gold" strokeWidth="5" />
      <path d={SILHOUETTE_PATHS[s.id]} className="fill-none stroke-gold/60" strokeWidth="4" transform="scale(0.74)" />
    </svg>
  ),
}));

export default function BeltBuilder({ prices }: { prices: GuidePrices }) {
  const [build, setBuild] = useState<BuildState>(DEFAULT_BUILD);
  const [artwork, setArtwork] = useState<File | null>(null);
  const [step, setStep] = useState(0);
  const [restored, setRestored] = useState(false);
  const changed = useRef(false);
  const top = useRef<HTMLDivElement>(null);
  const request = useCustomRequest();

  /* Bring back a design from an earlier visit. */
  useEffect(() => {
    const saved = loadBuild();
    if (!saved) return;
    setBuild(saved);
    setRestored(true);
  }, []);

  /* Save every change, so nobody loses a design to a closed tab. */
  useEffect(() => {
    if (changed.current) saveBuild(build);
  }, [build]);

  const update = (part: Partial<BuildState>) => {
    changed.current = true;
    setBuild((current) => ({ ...current, ...part }));
  };
  const set =
    <K extends keyof BuildState>(key: K) =>
    (value: BuildState[K]) =>
      update({ [key]: value } as Pick<BuildState, K>);

  const restart = () => {
    if (build.artwork?.previewUrl) URL.revokeObjectURL(build.artwork.previewUrl);
    clearBuild();
    changed.current = false;
    setBuild(DEFAULT_BUILD);
    setArtwork(null);
    setRestored(false);
    setStep(0);
    request.reset();
  };

  const go = (next: number) => {
    setStep(next);
    // Without this, Next leaves a phone scrolled to the bottom of the new step.
    requestAnimationFrame(() => top.current?.scrollIntoView({ block: 'start', behavior: 'instant' }));
  };

  if (request.sent) {
    return <RequestSent sent={request.sent} summary={describeBuild(build)} onRestart={restart} />;
  }

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,26rem)] lg:items-start lg:gap-10 xl:grid-cols-[minmax(0,1fr)_minmax(0,32rem)]">
      {/*
        Preview. On a phone it stays under the header while the options scroll,
        so a change is visible when it is made.
      */}
      <div className="sticky top-14 z-20 -mx-4 border-b border-line bg-canvas px-4 pb-3 pt-3 sm:-mx-6 sm:px-6 lg:top-24 lg:order-2 lg:mx-0 lg:border-0 lg:p-0">
        <div className="lg:border-plate lg:rounded-plate lg:bg-surface lg:p-5">
          <BeltPreview build={build} className={`${PREVIEW_BOX} sm:aspect-auto sm:h-40 lg:aspect-[860/280] lg:h-auto`} />
          <div className="mt-2.5 flex items-center justify-between gap-4 lg:hidden">
            <GuidePriceLine build={build} prices={prices} />
            <p className="text-sm text-subtle">Saved as you go</p>
          </div>
          <div className="mt-5 hidden border-t border-line pt-5 lg:block">
            <GuidePrice build={build} prices={prices} />
            <p className="mt-4 border-t border-line pt-4 text-sm text-subtle">
              Your design is saved on this device as you go.
            </p>
          </div>
        </div>
      </div>

      <div ref={top} className="min-w-0 scroll-mt-64 sm:scroll-mt-72 lg:order-1 lg:scroll-mt-24">
        <ol className="mb-8 grid grid-cols-5 border-b border-line" aria-label="Steps">
          {STEPS.map((label, i) => (
            <li key={label}>
              <button
                type="button"
                onClick={() => go(i)}
                aria-current={i === step ? 'step' : undefined}
                className={`-mb-px flex min-h-12 w-full flex-col items-center justify-center border-b-2 px-1 py-2 text-xs font-semibold leading-tight transition-colors sm:flex-row sm:gap-1.5 sm:text-sm ${
                  i === step ? 'border-primary text-link' : 'border-transparent text-muted hover:text-ink'
                }`}
              >
                <span>{i + 1}.</span> {label}
              </button>
            </li>
          ))}
        </ol>

        {restored && step === 0 && (
          <p className="mb-6 flex flex-wrap items-center justify-between gap-x-4 gap-y-1 rounded-plate border border-line bg-surface px-4 py-2.5 text-sm text-muted">
            We brought back the design you started earlier.
            <button type="button" onClick={restart} className="min-h-10 font-semibold text-link hover:text-link-hover">
              Start again
            </button>
          </p>
        )}

        {step === 0 && (
          <OptionGrid
            legend="Choose the plate shape"
            hint="Side plates follow the same shape. We can also draw your own outline: tell us in the last step."
            name="silhouette"
            items={shapes}
            value={build.silhouette}
            onChange={set('silhouette')}
          />
        )}

        {step === 1 && (
          <div className="flex flex-col gap-9">
            <OptionGrid
              legend="Metal and thickness"
              hint="The main thing that sets the price. Thicker and machine-cut plates show deeper detail."
              name="build"
              items={BUILDS.map((b) => ({ ...b, note: guidePrice(b.id, prices) ?? undefined }))}
              value={build.build}
              onChange={set('build')}
              columns="grid-cols-2"
            />
            <OptionGrid
              legend="Finish"
              hint="We confirm the exact plating with your quote."
              name="finish"
              items={FINISHES}
              value={build.finish}
              onChange={set('finish')}
              columns="sm:grid-cols-3"
            />
            <OptionGrid
              legend="How many plates?"
              name="plateCount"
              items={PLATE_COUNTS}
              value={build.plateCount}
              onChange={set('plateCount')}
              columns="grid-cols-2 sm:grid-cols-4"
            />
          </div>
        )}

        {step === 2 && (
          <div className="flex flex-col gap-9">
            <OptionGrid legend="Leather colour" name="leather" items={LEATHERS} value={build.leather} onChange={set('leather')} />
            <OptionGrid legend="Stitching" name="stitch" items={STITCHES} value={build.stitch} onChange={set('stitch')} />
            <OptionGrid legend="Strap size" name="size" items={BUILD_SIZES} value={build.size} onChange={set('size')} columns="sm:grid-cols-3" />
          </div>
        )}

        {step === 3 && (
          <div className="flex flex-col gap-9">
            <div>
              <h2 className="font-body text-base font-semibold normal-case text-ink">Your logo or artwork</h2>
              <p className="mb-3 mt-1 text-sm leading-relaxed text-muted">
                It goes on the centre plate, and is sent to us with your request. No artwork? Leave this
                empty and describe your idea in the next step.
              </p>
              {build.artwork && !artwork && (
                <p className="mb-3 text-sm leading-relaxed text-link">
                  {build.artwork.name} was attached on an earlier visit. Please choose the file again.
                </p>
              )}
              <ArtworkUpload
                value={artwork && build.artwork}
                onChange={(file, previewUrl) => {
                  setArtwork(file);
                  update({ artwork: file && { name: file.name, type: file.type, size: file.size, previewUrl } });
                }}
              />
            </div>

            <div>
              <label htmlFor="engraving" className="block text-base font-semibold text-ink">Nameplate</label>
              <p id="engraving-hint" className="mb-3 mt-1 text-sm leading-relaxed text-muted">
                A name, team or date. Leave it empty for a blank plate.
              </p>
              <input
                id="engraving"
                type="text"
                value={build.engraving}
                maxLength={ENGRAVING_MAX}
                aria-describedby="engraving-hint"
                onChange={(e) => update({ engraving: e.target.value })}
                placeholder="League Champion 2027"
                className="w-full rounded-plate border border-subtle/40 bg-surface px-4 py-3.5 font-body text-base text-ink placeholder:text-subtle/70 focus:border-primary focus:outline-none"
              />
              <p className="mt-2 text-right text-sm tabular-nums text-subtle">
                {build.engraving.length} of {ENGRAVING_MAX} characters
              </p>
            </div>
          </div>
        )}

        {/* Kept on the page while hidden, so going back to change something does not wipe the contact details. */}
        <div hidden={step !== 4}>
          <ReviewStep build={build} prices={prices} artwork={artwork} request={request} onEdit={go} />
        </div>

        <div className="mt-9 flex items-center justify-between gap-4 border-t border-line pt-6">
          {step > 0 ? (
            <button
              type="button"
              onClick={() => go(step - 1)}
              className="min-h-12 rounded-plate border border-subtle/40 px-6 font-display text-sm uppercase tracking-wide text-ink transition-colors hover:border-primary hover:text-link"
            >
              Back
            </button>
          ) : (
            <span />
          )}
          {step < STEPS.length - 1 && (
            <button
              type="button"
              onClick={() => go(step + 1)}
              className="min-h-12 rounded-plate bg-primary px-7 font-display text-sm uppercase tracking-wide text-on-primary transition-colors hover:bg-primary-hover"
            >
              Next: {STEPS[step + 1]}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
