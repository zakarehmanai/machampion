import type { Metadata } from 'next';
import { seoFor } from '@/lib/seoMeta';
import PageShell from '@/components/ui/PageShell';
import Accordion from '@/components/ui/Accordion';
import Button from '@/components/ui/Button';
import { plainText } from '@/components/ui/RichText';
import { getFaqs, getFaqsByCategory } from '@/lib/faqs';
import JsonLd from '@/components/seo/JsonLd';
import { faqJsonLd } from '@/lib/seo';

export const metadata: Metadata = { ...seoFor('/faqs')! };

const anchor = (category: string) => category.replace(/\s+/g, '-').toLowerCase();

export default async function FaqsPage() {
  const grouped = await getFaqsByCategory();
  const all = await getFaqs();

  return (
    <PageShell
      path="/faqs"
      name="Questions"
      title="Championship belt questions"
      intro="What people ask us before they order. If your question is not here, send it to us."
    >
      <div className="flex max-w-3xl flex-col gap-12">
        {grouped.map(([category, faqs]) => (
          <section key={category} aria-labelledby={anchor(category)}>
            <h2 id={anchor(category)} className="mb-3 text-2xl text-ink">{category}</h2>
            <div className="border-t border-line">
              {faqs.map((faq) => (
                <Accordion key={faq.id} question={faq.question} answer={faq.answer} />
              ))}
            </div>
          </section>
        ))}
      </div>

      <div className="mt-14 border-t border-line pt-10">
        <h2 className="text-2xl text-ink">Did we miss your question?</h2>
        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          <Button href="/contact" size="lg">Ask us</Button>
          <Button href="/build" variant="secondary" size="lg">Design your belt</Button>
        </div>
      </div>

      {/* Made from the same list as the visible answers, so the two cannot drift. */}
      <JsonLd data={faqJsonLd(all.map((faq) => ({ ...faq, answer: plainText(faq.answer) })))} />
    </PageShell>
  );
}
