'use client';

import { use } from 'react';

/**
 * Lets React start only when the whole page has arrived.
 *
 * Every page ends with a list of data in many small pieces. On a slow
 * connection React could start in the middle of that list. When the next piece
 * was missing, React 19 sometimes lost its place, threw the finished page away
 * and drew it all again (error 418). With the pieces arriving late on purpose,
 * that happened in about one of seven page views.
 *
 * React needs the whole list anyway, so waiting for it costs nothing.
 */
const arrived =
  typeof document !== 'undefined' && document.readyState === 'loading'
    ? new Promise<void>((done) => {
        // One turn later, so that React has read the last pieces too.
        document.addEventListener('DOMContentLoaded', () => setTimeout(done), { once: true });
      })
    : null;

export default function WhenArrived({ children }: { children: React.ReactNode }) {
  if (arrived) use(arrived);
  return children;
}
