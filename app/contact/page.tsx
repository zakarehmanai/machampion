import type { Metadata } from 'next';
import Link from 'next/link';
import { seoFor } from '@/lib/seoMeta';
import PageShell from '@/components/ui/PageShell';
import ContactForm from '@/components/contact/ContactForm';
import { site, whatsAppDisplay } from '@/lib/site';
import { listText } from '@/lib/format';
import { supportAvailable } from '@/lib/support/identity';
import { WhatsAppIcon } from '@/components/ui/Icons';

export const metadata: Metadata = { ...seoFor('/contact')! };

const H2 = 'font-body text-base font-semibold normal-case text-ink';
const LINK = 'text-link underline decoration-link/35 underline-offset-4 hover:decoration-link';

export default function ContactPage() {
  const addressLines = [
    site.address.street,
    [site.address.city, site.address.region].filter(Boolean).join(', '),
    [site.address.postalCode, site.address.country].filter(Boolean).join(' '),
  ].filter(Boolean) as string[];

  return (
    <PageShell
      path="/contact"
      name="Contact"
      title="Contact us"
      intro="Ask about a belt, a custom design or a bulk order. Your message goes to the people who make the belts."
    >
      <div className="grid grid-cols-[minmax(0,1fr)] gap-12 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] lg:gap-16">
        <ContactForm
          subject="Website enquiry"
          chat={supportAvailable()}
          messagePlaceholder="Tell us which belt you are interested in, how many you need and when you need them."
        />

        <aside className="flex flex-col gap-8 text-sm leading-relaxed">
          {(site.email || site.whatsapp) && (
            <div>
              <h2 className={H2}>Message us directly</h2>
              <ul className="mt-2.5 flex flex-col gap-2">
                {site.whatsapp && (
                  <li>
                    <a
                      href={`https://wa.me/${site.whatsapp}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`inline-flex items-center gap-2 ${LINK}`}
                    >
                      <WhatsAppIcon className="h-4 w-4" />
                      {whatsAppDisplay()}
                    </a>
                  </li>
                )}
                {site.email && (
                  <li>
                    <a href={`mailto:${site.email}`} className={LINK}>{site.email}</a>
                  </li>
                )}
              </ul>
            </div>
          )}

          <div>
            <h2 className={H2}>Already ordered?</h2>
            <p className="mt-2 text-muted">
              <Link href="/track-order" className={LINK}>Track your order</Link> with the reference we
              gave you. If something went wrong with a payment, tell us here and include the
              reference.
            </p>
          </div>

          <div>
            <h2 className={H2}>Quick answers</h2>
            <ul className="mt-2 flex flex-col gap-1.5 text-muted">
              <li>
                Delivery is free to the {listText(site.shipping.freeTo)}
                {site.shipping.worldwide && ', and quoted for other countries'}.
              </li>
              <li>Processing takes {site.fulfilment.processingTime}.</li>
              <li>
                More in our <Link href="/faqs" className={LINK}>questions and answers</Link>.
              </li>
            </ul>
          </div>

          {addressLines.length > 0 && (
            <div>
              <h2 className={H2}>Workshop</h2>
              <address className="mt-2 not-italic text-muted">
                {addressLines.map((line) => (
                  <span key={line} className="block">{line}</span>
                ))}
              </address>
              {/* Only with a real address: a map of the wrong place sends people there. */}
              <iframe
                title="Map showing the M.A Champions Belts workshop"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                className="mt-4 h-56 w-full rounded-plate border border-line"
                src={`https://www.google.com/maps?q=${encodeURIComponent(addressLines.join(', '))}&output=embed`}
              />
            </div>
          )}
        </aside>
      </div>
    </PageShell>
  );
}
