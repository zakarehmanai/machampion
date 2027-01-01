import type { Metadata } from 'next';
import Link from 'next/link';
import PageShell from '@/components/ui/PageShell';
import Button from '@/components/ui/Button';
import Accordion from '@/components/ui/Accordion';
import RichText, { plainText } from '@/components/ui/RichText';
import BuildCard from '@/components/product/BuildCard';
import BuildPriceTable from '@/components/pricing/BuildPriceTable';
import JsonLd from '@/components/seo/JsonLd';
import { seoFor } from '@/lib/seoMeta';
import { faqJsonLd } from '@/lib/seo';
import { buildPrices } from '@/lib/builds';
import { getCustomGalleryProducts, getShopProducts } from '@/lib/products';
import { site } from '@/lib/site';

/*
 * Products come from the database, so a statically rendered page would keep
 * serving a build-time snapshot forever. The admin API also revalidates these
 * paths on demand; this is the fallback.
 */
export const revalidate = 300;

export const metadata: Metadata = { ...seoFor('/custom')! };

/*
 * The steps describe only what the work involves. Specific promises, such as
 * proof turnaround, packaging or tracked shipping, sit behind `site.claims`
 * and stay out until the client confirms them.
 */
const STEPS = [
  {
    title: 'Send your idea',
    body: 'A logo, a sketch on paper or a photo is enough. If you would rather see it take shape, [design the belt on screen](/build) first.',
  },
  {
    title: 'Get a written price',
    body: 'We work out the plates, the metal and the strap with you, then put the price and the date in writing. Nothing is charged before that.',
  },
  {
    title: 'Approve the design',
    body: 'We draw the plate artwork and you check it: spelling, names, colours and layout. Ask for changes now, because metal cannot be undone.',
  },
  {
    title: 'We make and ship it',
    body: `The plates are cut, polished and plated, then fixed to the leather strap by hand. Delivery takes ${site.fulfilment.shippingTime}.`,
  },
] as const;

const CHOICES: [title: string, body: string][] = [
  ['Centre plate', 'Round, oval, winged, shield or your own outline, with your name, logo or artwork.'],
  ['Side plates', 'None, two, four or six. Good for dates, a city, sponsors or past winners.'],
  ['Metal and thickness', '2mm brass, 4mm, 4mm CNC, 6mm CNC, or separate layers stacked for a raised centre.'],
  ['Finish', 'Gold, silver or both on one plate. We can also add colour to lettering and logos.'],
  ['Strap', 'Black, oxblood, brown, white, blue or red leather, in adult, kids or a mini display size.'],
  ['Extras', 'Stones, a nameplate for engraving, and stitching in a second colour.'],
];

const WHO: [title: string, body: string][] = [
  [
    'Wrestling, boxing and MMA',
    'Main titles, tag team pairs and a belt for each weight class, all in your promotion’s name. See [boxing belts](/collections/boxing-championship-belts) and [MMA belts](/collections/mma-championship-belts).',
  ],
  [
    'Fantasy and local leagues',
    'A belt the winner keeps for a year, with room for the next name. See [fantasy football belts](/collections/fantasy-league-belts).',
  ],
  [
    'Sales teams and companies',
    'An award for the top seller of the quarter that people notice on a desk. Put the company logo in the centre and the winner’s name on the plate.',
  ],
  [
    'Gifts and events',
    'Birthdays, weddings, retirements and school prizes. One belt is fine. You do not need to order several.',
  ],
];

const FAQS = [
  {
    question: 'What files can I send?',
    answer:
      'JPG, PNG or PDF. If your logo only exists on a shirt or a wall, photograph it. We redraw everything as plate artwork, so the file does not need to be perfect.',
  },
  {
    question: 'How long does a custom belt take?',
    answer: `It depends on how much artwork has to be drawn, so we confirm the date in writing with your quote. For comparison, a ready design is processed in ${site.fulfilment.processingTime}.`,
  },
  {
    question: 'What makes a custom belt cost more?',
    answer:
      'Thicker plates, CNC cutting, stacked layers, more or larger plates and stones all add to the price. Our [cost guide](/blog/how-much-does-a-championship-belt-cost) goes through each one.',
  },
  {
    question: 'Can I order several belts with one design?',
    answer:
      'Yes. Tell us how many you need and what changes between them, such as the weight class or the winner’s name, and we will quote the set together.',
  },
];

export default async function CustomPage() {
  const [gallery, shop] = await Promise.all([getCustomGalleryProducts(), getShopProducts()]);

  return (
    <PageShell
      path="/custom"
      name="Custom belts"
      title="Custom championship belts"
      intro="Send us a logo, a sketch or just an idea, and we will make a championship belt from it. One belt or a full set of titles, made in our own workshop."
    >
      <div className="flex flex-col gap-3 sm:flex-row">
        <Button href="/build" size="lg">Design your belt</Button>
        <Button href="/build?start=upload" variant="secondary" size="lg">Send your artwork</Button>
      </div>

      <section aria-labelledby="steps" className="mt-16">
        <h2 id="steps" className="text-3xl text-ink">How a custom order works</h2>
        <ol className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((step, i) => (
            <li key={step.title} className="border-plate rounded-plate bg-surface p-6">
              <span aria-hidden="true" className="font-display text-2xl text-plated">{i + 1}</span>
              <h3 className="mt-3 font-body text-base font-semibold normal-case text-ink">{step.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted"><RichText>{step.body}</RichText></p>
            </li>
          ))}
        </ol>
      </section>

      {gallery.length > 0 && (
        <section aria-labelledby="gallery" className="mt-16">
          <h2 id="gallery" className="text-3xl text-ink">Belts we have built</h2>
          <ul className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {gallery.map((build) => (
              <li key={build.id}><BuildCard build={build} /></li>
            ))}
          </ul>
        </section>
      )}

      <section aria-labelledby="choices" className="mt-16">
        <h2 id="choices" className="text-3xl text-ink">What you can choose</h2>
        <dl className="mt-8 grid gap-x-10 gap-y-7 sm:grid-cols-2 lg:grid-cols-3">
          {CHOICES.map(([title, body]) => (
            <div key={title}>
              <dt className="text-base font-semibold text-ink">{title}</dt>
              <dd className="mt-1.5 text-sm leading-relaxed text-muted">{body}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section aria-labelledby="guide-prices" className="mt-16">
        <h2 id="guide-prices" className="text-3xl text-ink">Guide prices</h2>
        <p className="mb-7 mt-4 max-w-2xl text-base leading-relaxed text-muted">
          Every custom belt gets its own quote. These are the prices of the belts already in our
          shop, so you can see what each build costs before you ask. New artwork, extra plates and
          stones can add to them.
        </p>
        <BuildPriceTable builds={buildPrices(shop)} caption="What each championship belt build costs in our shop" />
      </section>

      <section aria-labelledby="who" className="mt-16">
        <h2 id="who" className="text-3xl text-ink">Who orders them</h2>
        <div className="mt-8 grid gap-x-10 gap-y-8 sm:grid-cols-2">
          {WHO.map(([title, body]) => (
            <div key={title}>
              <h3 className="font-body text-base font-semibold normal-case text-ink">{title}</h3>
              <p className="mt-1.5 max-w-xl text-base leading-relaxed text-muted"><RichText>{body}</RichText></p>
            </div>
          ))}
        </div>
      </section>

      <section aria-labelledby="custom-questions" className="mt-16 max-w-3xl">
        <h2 id="custom-questions" className="text-3xl text-ink">Questions about custom belts</h2>
        <div className="mt-6 border-t border-line">
          {FAQS.map((faq) => <Accordion key={faq.question} {...faq} />)}
        </div>
        <JsonLd data={faqJsonLd(FAQS.map((f) => ({ ...f, answer: plainText(f.answer) })))} />
        <p className="mt-6 text-base leading-relaxed text-muted">
          More help:{' '}
          <Link href="/blog/design-your-own-championship-belt" className="text-link underline decoration-link/35 underline-offset-4 hover:decoration-link">
            how to design your own championship belt
          </Link>
          .
        </p>
      </section>

      <div className="border-plate mt-16 rounded-plate bg-surface px-6 py-10 text-center">
        <h2 className="text-3xl text-ink">Ready to start?</h2>
        <p className="mx-auto mt-3 max-w-md text-base leading-relaxed text-muted">
          It is a request for a price, not an order. You decide after you have seen it.
        </p>
        <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
          <Button href="/build" size="lg">Design your belt</Button>
          <Button href="/contact" variant="secondary" size="lg">Ask a question</Button>
        </div>
      </div>
    </PageShell>
  );
}
