import SectionHeading from '@/components/ui/SectionHeading';
import { FactoryIcon, GlobeIcon, HideIcon, PlatingIcon } from '@/components/ui/Icons';
import { site } from '@/lib/site';
import { listText } from '@/lib/format';

const POINTS = [
  {
    Icon: FactoryIcon,
    title: 'Made in our own workshop',
    body: 'We cut the plates, plate them, and stitch and assemble the belt ourselves. You deal with the people who make it.',
  },
  {
    Icon: HideIcon,
    title: 'Real cowhide straps',
    body: 'Leather straps, not vinyl or bonded leather. Premium builds have a sealed, painted edge.',
  },
  {
    Icon: PlatingIcon,
    title: 'Real 24K gold plating',
    body: 'A belt we describe as 24K gold is plated with real gold over a polished base. It is not yellow lacquer.',
  },
  {
    Icon: GlobeIcon,
    title: 'Shipped worldwide',
    body: `Delivery to the ${listText(site.shipping.freeTo)} is free. We ship to other countries too and quote it with your order.`,
  },
] as const;

export default function WhyUs() {
  return (
    <section className="border-t border-line py-14 sm:py-20" aria-labelledby="why-title">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <SectionHeading title="What you get" titleId="why-title" />

        <ul className="mt-9 grid gap-x-8 gap-y-9 sm:grid-cols-2 lg:grid-cols-4">
          {POINTS.map(({ Icon, title, body }) => (
            <li key={title}>
              <Icon className="h-7 w-7 text-link" />
              <h3 className="mt-4 font-body text-base font-semibold normal-case text-ink">{title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">{body}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
