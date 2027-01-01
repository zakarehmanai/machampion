/**
 * The same quote request as plain text, for customers who would rather send it
 * on WhatsApp or by email than through the form. A link cannot carry a file,
 * so the text asks them to attach their artwork themselves.
 */

import { describeBuild, type BuildState } from './builder';
import { mailtoHref, whatsAppHref } from './site';

export interface QuoteMessage {
  build: BuildState;
  /** What the builder showed, e.g. "from $270". */
  guide: string | null;
  name: string;
  email: string;
  country: string;
  quantity: string;
  neededBy: string;
  notes: string;
}

export function quoteText({ build, guide, name, email, country, quantity, neededBy, notes }: QuoteMessage): string {
  const lines = ['Championship belt quote request', ''];
  for (const [label, value] of describeBuild(build)) lines.push(`${label}: ${value}`);
  if (quantity) lines.push(`How many: ${quantity}`);
  if (neededBy) lines.push(`Needed by: ${neededBy}`);
  if (country.trim()) lines.push(`Deliver to: ${country.trim()}`);
  if (guide) lines.push(`Guide price shown: ${guide}`);
  if (name || email) lines.push('');
  if (name) lines.push(`Name: ${name}`);
  if (email) lines.push(`Email: ${email}`);
  if (notes.trim()) lines.push('', notes.trim());
  if (build.artwork) lines.push('', `(I will attach ${build.artwork.name} to this chat.)`);
  return lines.join('\n');
}

export function quoteLinks(message: QuoteMessage): { whatsapp: string | null; email: string | null } {
  const text = quoteText(message);
  const mail = mailtoHref('Championship belt quote request');
  return {
    whatsapp: whatsAppHref(text),
    email: mail && `${mail}&body=${encodeURIComponent(text)}`,
  };
}
