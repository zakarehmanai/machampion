'use client';

import { useEffect, useRef, type RefObject } from 'react';

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled])';

/**
 * What every panel that covers the page needs. Put the returned ref on the
 * panel itself.
 *
 *  - Focus moves into the panel, and back to whatever opened it afterwards.
 *  - Tab goes round inside it. Without that a keyboard user tabs straight out
 *    into the page behind, which they cannot see.
 *  - Escape closes it, and the page behind does not scroll.
 */
export function useDialog<T extends HTMLElement = HTMLDivElement>(
  open: boolean,
  onClose: () => void
): RefObject<T | null> {
  const panel = useRef<T>(null);
  const close = useRef(onClose);
  close.current = onClose;

  useEffect(() => {
    if (!open) return;

    const openedFrom = document.activeElement as HTMLElement | null;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const controls = () =>
      [...(panel.current?.querySelectorAll<HTMLElement>(FOCUSABLE) ?? [])].filter(
        (el) => el.tabIndex >= 0 && el.getClientRects().length > 0
      );
    controls()[0]?.focus({ preventScroll: true });

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        close.current();
        return;
      }
      if (e.key !== 'Tab') return;

      const all = controls();
      const first = all[0];
      const last = all[all.length - 1];
      if (!first || !last) return;

      const at = document.activeElement;
      const outside = !panel.current?.contains(at);
      if (outside || (!e.shiftKey && at === last)) {
        e.preventDefault();
        first.focus();
      } else if (e.shiftKey && at === first) {
        e.preventDefault();
        last.focus();
      }
    };

    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = overflow;
      openedFrom?.focus({ preventScroll: true });
    };
  }, [open]);

  return panel;
}
