'use client';

import type { CartItem } from './cart';
import { formatPrice } from './format';
import { recordOrder } from './recordOrder';

/**
 * The cart as the server wants it. No prices, because it looks those up itself.
 * Strap size, leather and engraving are recorded with the order, never priced.
 */
export const orderLines = (items: CartItem[]) =>
  items.map((i) => ({
    slug: i.slug,
    variantId: typeof i.selection.variant === 'string' ? i.selection.variant : null,
    quantity: i.quantity,
    specLines: i.specLines,
  }));

/** The cart as a WhatsApp message. */
export function cartMessage(items: CartItem[], notes: string, subtotal: number): string {
  return [
    'Hi, I would like to order:',
    '',
    ...items.map(
      (i) =>
        `${i.quantity} × ${i.name}\n  ${i.specLines.join('\n  ')}\n  ${formatPrice(
          i.unitPrice * i.quantity,
          i.currency
        )}`
    ),
    '',
    `Subtotal: ${formatPrice(subtotal)}`,
    notes.trim() ? `\nNotes: ${notes.trim()}` : '',
  ].join('\n');
}

/**
 * Saves a copy of the order before the tab leaves for WhatsApp. We cannot read
 * the conversation afterwards, so without this an order exists only if the
 * customer really sends the message. Never blocks the handoff.
 */
export function recordCart(items: CartItem[], notes: string, channel: 'whatsapp' | 'copy'): void {
  void recordOrder({ kind: 'cart', channel, note: notes, items: orderLines(items) });
}
