import type { Metadata } from 'next';
import Link from 'next/link';
import { seoFor } from '@/lib/seoMeta';
import PageShell from '@/components/ui/PageShell';
import Button from '@/components/ui/Button';
import { site, yearsInBusiness } from '@/lib/site';
import { ALL_BELTS_SLUG } from '@/lib/tiers';
import { FactoryIcon, GlobeIcon, HideIcon, PlatingIcon } from '@/components/ui/Icons';

export const metadata: Metadata = { ...seoFor('/about')! };

/**
 * Written from what the client has told us: in-house manufacturing, real
 * cowhide, 24k plating, worldwide shipping, plus facts about the craft itself.
 *
 * Founding year, team size and workshop location are NOT invented. Each of
 * those sections renders only when the value exists in lib/site.ts.
 */

const STAGES = [
  {
    Icon: FactoryIcon,
    title: 'The plates are cut',
    body: 'Brass is etched, zinc is cast, and CNC plates are cut by machine from solid metal. The deeper the cut, the more the design stands out and the more shadow it throws.',
  },
  {
    Icon: PlatingIcon,
    title: 'They are polished, then plated',
    body: 'Polishing comes first because plating follows whatever is under it. Gold over a smooth base looks deep and bright. Gold over scratches still shows the scratches.',
  },
  {
    Icon: HideIcon,
    title: 'The strap is made',
    body: 'We cut the strap from cowhide, tool the border and fit the snaps. Premium builds also get a sealed, painted edge.',
  },
  {
    Icon: GlobeIcon,
    title: 'The belt is put together',
    body: 'Each plate is fixed to the strap by hand. Then the belt is checked and packed for delivery.',
  },
] as const;

const LINK = 'text-link underline decoration-link/35 underline-offset-4 hover:decoration-link';

export default function AboutPage() {
  const years = yearsInBusiness();

  return (
    <PageShell
      path="/about"
      name="About us"
      title="We make championship belts"
      intro="We are not a reseller. We cut, plate, stitch and assemble our belts in our own workshop, and ship them worldwide."
    >
      <div className="max-w-2xl text-base leading-relaxed text-muted">
        <p>
          People judge a championship belt up close. They pick it up, turn it over and run a thumb
          across the plate. So we spend our time on what they will notice: how deep the design is
          cut, how even the plating is and how the edge of the strap is finished.
        </p>
        <p className="mt-4">
          We make wrestling title belts, boxing and MMA belts, fantasy league trophies, company
          awards and single belts from a customer’s own artwork. You can{' '}
          <Link href={`/collections/${ALL_BELTS_SLUG}`} className={LINK}>shop our designs</Link> or{' '}
          <Link href="/custom" className={LINK}>have one made</Link>.
        </p>
        {years !== null && <p className="mt-4">We have been making belts for {years} years.</p>}
      </div>

      <section aria-labelledby="how" className="mt-16">
        <h2 id="how" className="text-3xl text-ink">How we make a belt</h2>
        <ol className="mt-8 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {STAGES.map(({ Icon, title, body }) => (
            <li key={title}>
              <Icon className="h-7 w-7 text-gold" />
              <h3 className="mt-4 font-body text-base font-semibold normal-case text-ink">{title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">{body}</p>
            </li>
          ))}
        </ol>
        <p className="mt-8 text-base text-muted">
          Read more in{' '}
          <Link href="/blog/how-championship-belts-are-made" className={LINK}>
            how championship belts are made
          </Link>
          .
        </p>
      </section>

      {site.address.city && (
        <section aria-labelledby="where" className="mt-16">
          <h2 id="where" className="text-3xl text-ink">Where we are</h2>
          <p className="mt-3 max-w-2xl text-base leading-relaxed text-muted">
            Our workshop is in {[site.address.city, site.address.country].filter(Boolean).join(', ')}.
          </p>
        </section>
      )}

      <div className="mt-16 border-t border-line pt-10">
        <h2 className="text-3xl text-ink">Talk to the people who make them</h2>
        <p className="mt-4 max-w-2xl text-base leading-relaxed text-muted">
          Ask about a belt, a deadline or a design. Your message goes to the workshop.
        </p>
        <div className="mt-7 flex flex-col gap-3 sm:flex-row">
          <Button href="/contact" size="lg">Contact us</Button>
          <Button href="/build" variant="secondary" size="lg">Design your belt</Button>
        </div>
      </div>
    </PageShell>
  );
}
