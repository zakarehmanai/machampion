'use client';

import { useSyncExternalStore } from 'react';

/** Far enough for the first button on a page to move out from under the floating ones. */
const FAR = 160;

function subscribe(onChange: () => void) {
  window.addEventListener('scroll', onChange, { passive: true });
  window.addEventListener('resize', onChange);
  return () => {
    window.removeEventListener('scroll', onChange);
    window.removeEventListener('resize', onChange);
  };
}

/** A page too short to scroll that far counts as scrolled, or the buttons would never show on it. */
const scrolled = () =>
  window.scrollY > FAR || document.documentElement.scrollHeight - window.innerHeight <= FAR;

/**
 * True once the visitor has moved down the page. On phones the floating
 * WhatsApp and chat buttons wait for this, because at the top of the home page
 * they sat on "Shop all belts". Larger screens have room and ignore it.
 */
export const useScrolled = (): boolean => useSyncExternalStore(subscribe, scrolled, () => false);

/** Add to a floating button while `useScrolled()` is false. */
export const WAIT_ON_PHONES = 'max-sm:invisible max-sm:opacity-0';
