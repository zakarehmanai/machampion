/**
 * Light and dark theme: the storage key and the script that applies a saved
 * choice before the first paint.
 *
 * This file must not say 'use client'. The script used to live next to the
 * toggle button, in a browser-only file. The layout then sent a reference to
 * that file instead of the text, so React could not start on <head> until seven
 * script files had loaded. On a slow phone it sometimes lost its place, threw
 * away the finished page and drew it all again.
 */

export const THEME_KEY = 'ma-theme';

export const themeInitScript = `
(function () {
  try {
    var stored = localStorage.getItem('${THEME_KEY}');
    if (stored === 'light' || stored === 'dark') {
      document.documentElement.setAttribute('data-theme', stored);
    }
  } catch (e) {}
})();
`;
