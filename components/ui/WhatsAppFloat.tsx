'use client';

import { usePathname } from 'next/navigation';
import { whatsAppHref } from '@/lib/site';
import { useScrolled, WAIT_ON_PHONES } from '@/lib/useScrolled';
import { WhatsAppIcon } from '@/components/ui/Icons';

/**
 * Floating WhatsApp button.
 *
 * Renders nothing at all when no number is configured — a float button that
 * opens a broken wa.me link is worse than no button, because it looks like a
 * working support channel.
 *
 * Positioned bottom-LEFT so it never covers the toast stack or a cart CTA.
 *
 * The green is WhatsApp's darker brand green. A white icon on the bright one
 * (#25D366) is 2:1, too faint for anyone with weak eyesight; this is 4:1.
 */
export default function WhatsAppFloat() {
  const pathname = usePathname();
  const moved = useScrolled();
  const href = whatsAppHref('Hi, I have a question about a championship belt.');
  // No job in the admin panel, where it sat on top of the support inbox. None
  // on the cart page either: that has its own WhatsApp button, and on a phone
  // this one covered the total.
  if (!href || /^\/(admin|cart)/.test(pathname ?? '')) return null;

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with us on WhatsApp"
      className={`whatsapp-float fixed bottom-4 left-4 z-30 grid h-13 w-13 place-items-center rounded-full bg-[#128C7E] p-3.5 text-white shadow-lg transition hover:scale-105 motion-reduce:transition-none motion-reduce:hover:scale-100 ${moved ? '' : WAIT_ON_PHONES}`}
    >
      <WhatsAppIcon className="h-6 w-6" />
    </a>
  );
}
