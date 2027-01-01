import type { Metadata } from 'next';
import Link from 'next/link';
import PageShell from '@/components/ui/PageShell';
import Button from '@/components/ui/Button';
import Accordion from '@/components/ui/Accordion';
import { plainText } from '@/components/ui/RichText';
import BuildPriceTable from '@/components/pricing/BuildPriceTable';
import JsonLd from '@/components/seo/JsonLd';
import { seoFor } from '@/lib/seoMeta';
import { faqJsonLd } from '@/lib/seo';
import { buildPrices } from '@/lib/builds';
import { getShopProducts } from '@/lib/products';
import { ALL_BELTS_SLUG, getMaterialTiers } from '@/lib/tiers';
import { listText } from '@/lib/format';
import { site } from '@/lib/site';
import type { TierCompare } from '@/lib/types';

/*
 * Products come from the database, so a statically rendered page would keep
 * serving a build-time snapshot forever. The admin API also revalidates these
 * paths on demand; this is the fallback.
 */
export const revalidate = 300;

export const metadata: Metadata = { ...seoFor('/pricing')! };

/*
 * The comparison covers the three metals only. It used to have six columns,
 * mixing metals with a finish (24K gold), a sport (boxing) and a service (fully
 * custom), three of them under prices nobody had confirmed, and rows for weight
 * and build time that were a dash all the way across.
 */
const METALS = ['brass', 'zinc', 'hd-cnc-premium'];

const ROWS: { key: keyof TierCompare; label: string }[] = [
  { key: 'plateMetal', label: 'Plate' },
  { key: 'etching', label: 'Detail' },
  { key: 'plating', label: 'Finish' },
  { key: 'leather', label: 'Strap' },
  { key: 'stones', label: 'Stones' },
  { key: 'bestFor', label: 'Best for' },
];

const LINK = 'text-link underline decoration-link/35 underline-offset-4 hover:decoration-link';

const FAQS = [
  {
    question: 'Does strap size or leather colour change the price?',
    answer:
      'No. On a ready design, the strap size, the leather colour and an engraving of up to 24 characters are included in the price shown.',
  },
  {
    question: 'Why do two belts in the same build have different prices?',
    answer:
      'Some designs have more side plates, stones or separate layers, so they take more metal and more time. The price on each belt’s page is the price you pay for that design.',
  },
  {
    question: 'How much does a custom belt cost?',
    answer:
      'We price each custom design by its plates, metal and artwork, and send you the price in writing before you pay. The table above is a fair guide to where it will land. [Start a custom design](/build).',
  },
  {
    question: 'Will I pay anything on top of the belt price?',
    answer: `Delivery to the ${listText(site.shipping.freeTo)} is free. Delivery to other countries is quoted with your order. Your country may also charge import duty or tax on arrival, which we do not control and cannot include.`,
  },
  {
    question: 'How do I pay?',
    answer:
      'By PayPal or USDT at checkout, or place the order on WhatsApp. We check every payment by hand before we start your belt.',
  },
];

export default async function PricingPage() {
  const [shop, tiers] = await Promise.all([getShopProducts(), getMaterialTiers()]);
  const metals = METALS.flatMap((id) => tiers.find((t) => t.id === id) ?? []);

  return (
    <PageShell
      path="/pricing"
      name="Prices"
      title="Championship belt prices"
      intro="The price depends on the build: which metal the plates are made from, how thick they are and how the design is cut. Almost every belt in the shop can be ordered in the first four builds below."
    >
      <section aria-labelledby="by-build">
        <h2 id="by-build" className="sr-only">Prices by build</h2>
        <BuildPriceTable builds={buildPrices(shop)} caption="Championship belt prices by build" />
        <p className="mt-4 max-w-2xl text-sm leading-relaxed text-muted">
          These are the prices of the {shop.length} designs in our shop today, in US dollars.
        </p>
        <div className="mt-7 flex flex-col gap-3 sm:flex-row">
          <Button href={`/collections/${ALL_BELTS_SLUG}`} size="lg">Shop all belts</Button>
          <Button href="/build" variant="secondary" size="lg">Price a custom design</Button>
        </div>
      </section>

      <section aria-labelledby="metals" className="mt-16">
        <h2 id="metals" className="text-3xl text-ink">Brass, zinc and CNC compared</h2>
        <p className="mt-4 max-w-2xl text-base leading-relaxed text-muted">
          The metal changes how the belt looks up close more than anything else does. Our guide to{' '}
          <Link href="/blog/choosing-a-championship-belt-plate-material" className={LINK}>
            brass, zinc and CNC plates
          </Link>{' '}
          explains each one.
        </p>

        {/* Phones get one card per metal. From md up, a table to read across. */}
        <div className="mt-7 grid gap-4 md:hidden">
          {metals.map((tier) => (
            <div key={tier.id} className="border-plate rounded-plate bg-surface p-5">
              <h3 className="text-xl text-ink">{tier.name}</h3>
              <dl className="mt-3 text-sm">
                {ROWS.map((row) => (
                  <div key={row.key} className="flex gap-4 border-t border-line/60 py-2.5">
                    <dt className="w-20 shrink-0 font-semibold text-ink">{row.label}</dt>
                    <dd className="text-muted">{tier.compare[row.key]}</dd>
                  </div>
                ))}
              </dl>
              <Link href={`/collections/${tier.slug}`} className={`mt-2 inline-block text-sm ${LINK}`}>
                See {tier.name} belts
              </Link>
            </div>
          ))}
        </div>

        <table className="border-plate mt-7 hidden w-full table-fixed border-separate border-spacing-0 rounded-plate bg-surface text-left text-sm md:table">
          <caption className="sr-only">Brass, zinc and CNC championship belt plates compared</caption>
          <thead>
            <tr>
              <td className="w-32 border-b border-line px-5 py-4" />
              {metals.map((tier) => (
                <th key={tier.id} scope="col" className="border-b border-line px-5 py-4">
                  <Link href={`/collections/${tier.slug}`} className="font-display text-xl uppercase leading-none text-ink hover:text-link">
                    {tier.name}
                  </Link>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {ROWS.map((row, i) => (
              <tr key={row.key} className="align-top">
                <th scope="row" className={`px-5 py-3.5 font-semibold text-ink ${i ? 'border-t border-line/60' : ''}`}>
                  {row.label}
                </th>
                {metals.map((tier) => (
                  <td key={tier.id} className={`px-5 py-3.5 text-muted ${i ? 'border-t border-line/60' : ''}`}>
                    {tier.compare[row.key]}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section aria-labelledby="price-questions" className="mt-16 max-w-3xl">
        <h2 id="price-questions" className="text-3xl text-ink">Questions about price</h2>
        <div className="mt-6 border-t border-line">
          {FAQS.map((faq) => <Accordion key={faq.question} {...faq} />)}
        </div>
        <JsonLd data={faqJsonLd(FAQS.map((f) => ({ ...f, answer: plainText(f.answer) })))} />
      </section>
    </PageShell>
  );
}
