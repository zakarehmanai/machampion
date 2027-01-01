import type { Metadata } from 'next';
import Link from 'next/link';
import { seoFor } from '@/lib/seoMeta';
import PageShell from '@/components/ui/PageShell';
import BuildRouteSwitch from '@/components/builder/BuildRouteSwitch';
import { buildPrices } from '@/lib/builds';
import { getShopProducts } from '@/lib/products';

/* Guide prices come from the belts on sale, so refresh with them. */
export const revalidate = 300;

export const metadata: Metadata = { ...seoFor('/build')! };

const LINK = 'text-link underline decoration-link/35 underline-offset-4 hover:decoration-link';

export default async function BuildPage() {
  const builds = buildPrices(await getShopProducts());
  const prices = {
    currency: builds[0]?.currency ?? 'USD',
    from: Object.fromEntries(builds.map((b) => [b.name, b.min])),
  };

  return (
    <PageShell
      path="/build"
      name="Design your belt"
      title="Design your own championship belt"
      intro="Design it on screen, or send us a logo, sketch or photo. We reply with a written price, and nothing is made or charged until you approve it."
    >
      <BuildRouteSwitch prices={prices} />

      <section aria-labelledby="after-you-send" className="mt-20 border-t border-line pt-12">
        <h2 id="after-you-send" className="text-3xl text-ink">How your price is worked out</h2>
        <div className="mt-6 grid gap-x-12 gap-y-5 text-base leading-relaxed text-muted lg:grid-cols-2">
          <p>
            The metal and its thickness matter most, so the builder shows what our shop designs start at
            in the build you pick. See the <Link href="/pricing" className={LINK}>full price list</Link>,
            or read <Link href="/blog/how-much-does-a-championship-belt-cost" className={LINK}>how much a championship belt costs</Link>.
          </p>
          <p>
            Your own design can cost more than that guide if it needs extra plates, stones, raised layers
            or a lot of drawing. We tell you the full price in writing before you decide. Our guide to{' '}
            <Link href="/blog/design-your-own-championship-belt" className={LINK}>designing your own belt</Link>{' '}
            has tips on lettering, logos and side plates.
          </p>
        </div>
      </section>
    </PageShell>
  );
}
