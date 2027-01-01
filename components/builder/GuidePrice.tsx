import { BUILDS, guidePrice, nameOf, type BuildState, type GuidePrices } from '@/lib/builder';

/** The guide price on one line, for the small preview that follows you on a phone. */
export function GuidePriceLine({ build, prices }: { build: BuildState; prices: GuidePrices }) {
  const price = guidePrice(build.build, prices);
  return (
    <p className="text-sm text-muted">
      {price ? (
        <>
          Guide price <strong className="text-ink">{price}</strong>
        </>
      ) : (
        'We send your price in writing'
      )}
    </p>
  );
}

/** The guide price, what it means and what can change it. */
export default function GuidePrice({ build, prices }: { build: BuildState; prices: GuidePrices }) {
  const price = guidePrice(build.build, prices);

  return (
    <div>
      {price && (
        <>
          <p className="text-sm font-semibold text-ink">Guide price</p>
          <p aria-live="polite" className="mt-1 font-display text-3xl text-plated">{price}</p>
          <p className="mt-2 text-sm leading-relaxed text-muted">
            {build.build === 'unsure'
              ? 'The starting prices of our four standard builds, from the thinnest to the thickest.'
              : `What the belts in our shop start at in ${nameOf(BUILDS, build.build)}.`}{' '}
            This is not a quote. We send yours in writing after seeing the design.
          </p>
        </>
      )}

      <dl className="mt-4 flex flex-col gap-2.5 border-t border-line pt-4 text-sm leading-relaxed">
        <div>
          <dt className="font-semibold text-ink">Sets the guide price</dt>
          <dd className="text-muted">The build: which metal and how thick.</dd>
        </div>
        <div>
          <dt className="font-semibold text-ink">Can raise your quote</dt>
          <dd className="text-muted">More plates, stones, raised layers and detailed artwork.</dd>
        </div>
        <div>
          <dt className="font-semibold text-ink">No extra cost on our shop belts</dt>
          <dd className="text-muted">Strap size, leather colour and engraving.</dd>
        </div>
      </dl>
    </div>
  );
}
