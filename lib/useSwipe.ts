'use client';

import { useRef, type TouchEvent } from 'react';

/** A sideways drag shorter than this is a tap or a scroll, not a swipe. */
const DISTANCE = 40;

/**
 * Left and right swipes on a photo. `swiped` is true after one until the next
 * touch, because the tap that ends a swipe must not also count as a press.
 */
export function useSwipe(go: (step: 1 | -1) => void, enabled: boolean) {
  const start = useRef<{ x: number; y: number } | null>(null);
  const swiped = useRef(false);

  const onTouchStart = (e: TouchEvent) => {
    swiped.current = false;
    // Two fingers are a pinch. Once zoomed in, a drag moves the photo about.
    const zoomed = (window.visualViewport?.scale ?? 1) > 1.05;
    const touch = e.touches[0];
    start.current =
      enabled && touch && e.touches.length === 1 && !zoomed
        ? { x: touch.clientX, y: touch.clientY }
        : null;
  };

  const onTouchEnd = (e: TouchEvent) => {
    const from = start.current;
    const touch = e.changedTouches[0];
    start.current = null;
    if (!from || !touch) return;

    const dx = touch.clientX - from.x;
    if (Math.abs(dx) > DISTANCE && Math.abs(dx) > Math.abs(touch.clientY - from.y) * 1.5) {
      swiped.current = true;
      go(dx < 0 ? 1 : -1);
    }
  };

  return { swiped, handlers: { onTouchStart, onTouchEnd } };
}
