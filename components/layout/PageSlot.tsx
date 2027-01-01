'use client';

/**
 * Renders the page and nothing else.
 *
 * It stands between <main> and the page because the page's error screen is a
 * separate file. While that file loads, React waits at whatever is directly
 * above it, and when that is a real element like <main> it can lose its place
 * and redraw the whole page. Waiting inside a component is safe.
 */
export default function PageSlot({ children }: { children: React.ReactNode }) {
  return children;
}
