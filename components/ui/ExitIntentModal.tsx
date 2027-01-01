'use client';

import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import { CloseIcon, WhatsAppIcon } from '@/components/ui/Icons';
import { openSupport } from '@/lib/support/client';
import { useDialog } from '@/lib/useDialog';
import { whatsAppHref } from '@/lib/site';

const SESSION_KEY = 'ma-exit-shown';

/**
 * True when this visit has already seen it. Some browsers block storage and
 * throw here. We could not remember showing it then, so it is never shown.
 */
function alreadyShown(): boolean {
  try {
    return window.sessionStorage.getItem(SESSION_KEY) !== null;
  } catch {
    return true;
  }
}

/**
 * One offer of help before a visitor leaves.
 *
 * This used to ask for an email address, answer "You're on the list", and
 * store nothing: no mailing list is connected. It now offers the two things
 * that do work, the support chat and WhatsApp.
 *
 * Rules, because this pattern is usually done badly:
 *  - Once per session, tracked in sessionStorage.
 *  - Desktop pointer devices only. On touch there is no "moving to the close
 *    button" signal, so the same trigger fires on ordinary scrolling.
 *  - Never before 20 seconds: an interruption on a bounce helps nobody.
 *  - Never while paying, and never in the admin panel or the account pages.
 */
export default function ExitIntentModal({ chat }: { chat: boolean }) {
  const [open, setOpen] = useState(false);
  const whatsApp = whatsAppHref('Hi, can you help me choose a championship belt?');
  const showing = open && (chat || whatsApp !== null);
  const panel = useDialog(showing, () => setOpen(false));
  const pathname = usePathname();
  const quiet = /^\/(admin|cart|order-confirmation|account|reset-password)/.test(pathname ?? '');

  useEffect(() => {
    if (quiet || alreadyShown()) return;
    // Touch and coarse pointers get no exit-intent at all.
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;

    let armed = false;
    const armTimer = window.setTimeout(() => {
      armed = true;
    }, 20_000);

    const onLeave = (e: MouseEvent) => {
      // Only when the cursor leaves the page through the TOP of the window.
      if (!armed || e.relatedTarget !== null || e.clientY > 4) return;
      setOpen(true);
      window.sessionStorage.setItem(SESSION_KEY, '1');
      document.removeEventListener('mouseout', onLeave);
    };

    document.addEventListener('mouseout', onLeave);
    return () => {
      window.clearTimeout(armTimer);
      document.removeEventListener('mouseout', onLeave);
    };
  }, [quiet]);

  if (!showing) return null;

  return (
    <div className="fixed inset-0 z-[85] flex items-center justify-center p-4">
      <button
        type="button"
        tabIndex={-1}
        aria-hidden="true"
        onClick={() => setOpen(false)}
        className="absolute inset-0 cursor-default bg-black/70"
      />

      <div
        ref={panel}
        role="dialog"
        aria-modal="true"
        aria-labelledby="exit-title"
        className="border-plate relative w-full max-w-md rounded-plate bg-surface p-8"
      >
        <button
          type="button"
          onClick={() => setOpen(false)}
          aria-label="Close"
          className="absolute right-3 top-3 grid h-10 w-10 place-items-center text-subtle hover:text-ink"
        >
          <CloseIcon className="h-5 w-5" />
        </button>

        <h2 id="exit-title" className="pr-8 text-2xl text-ink">
          Not sure which belt to choose?
        </h2>
        <p className="mt-3 text-base leading-relaxed text-muted">
          Tell us what it is for and your budget. We will suggest a build and give you a price.
        </p>

        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          {chat && (
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                openSupport({ topic: 'product' });
              }}
              className="flex-1 rounded-plate bg-primary px-5 py-3 font-display text-sm uppercase tracking-wide text-on-primary hover:bg-primary-hover"
            >
              Ask in the chat
            </button>
          )}
          {whatsApp && (
            <a
              href={whatsApp}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setOpen(false)}
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-plate border border-subtle/40 px-5 py-3 font-display text-sm uppercase tracking-wide text-ink hover:border-primary hover:text-link"
            >
              <WhatsAppIcon className="h-4 w-4" />
              WhatsApp us
            </a>
          )}
        </div>
      </div>
    </div>
  );
}
