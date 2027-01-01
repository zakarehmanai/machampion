import raw from '@/data/faqs.json';
import { site } from './site';

export interface Faq {
  id: string;
  category: string;
  question: string;
  /** May contain links written as [label](/path). */
  answer: string;
  /** true where the answer avoids a figure we have not confirmed yet. */
  needsConfirmation: boolean;
}

/*
 * Times come from lib/site.ts. The FAQ used to say "we confirm your build time
 * on your quote" while every product page promised 7–8 days.
 */
const fillIn = (text: string): string =>
  text
    .replaceAll('{processing}', site.fulfilment.processingTime)
    .replaceAll('{delivery}', site.fulfilment.shippingTime);

export async function getFaqs(): Promise<Faq[]> {
  return (raw.faqs as Faq[]).map((faq) => ({ ...faq, answer: fillIn(faq.answer) }));
}

/** Grouped in the order categories first appear, so the page reads sensibly. */
export async function getFaqsByCategory(): Promise<[string, Faq[]][]> {
  const map = new Map<string, Faq[]>();

  for (const faq of await getFaqs()) {
    const list = map.get(faq.category) ?? [];
    list.push(faq);
    map.set(faq.category, list);
  }

  return [...map.entries()];
}
