/**
 * Lets Node run the app's own modules in tests.
 *
 *   node --import ./scripts/lib/app-modules.mjs --experimental-strip-types …
 *
 * The app is written for a bundler, which finds './card' and '@/data/x.json' by
 * itself. Node does not. This fills in the missing ".ts", the "@/" shortcut
 * and JSON files, so tests use the real code and not a copy of it.
 */

import { readFileSync } from 'node:fs';
import { registerHooks } from 'node:module';
import { fileURLToPath } from 'node:url';

const ROOT = new URL('../../', import.meta.url);

registerHooks({
  resolve(specifier, context, next) {
    const target = specifier.startsWith('@/') ? new URL(specifier.slice(2), ROOT).href : specifier;
    try {
      return next(target, context);
    } catch (error) {
      if (error?.code === 'ERR_MODULE_NOT_FOUND' && /^(\.|file:)/.test(target)) return next(`${target}.ts`, context);
      throw error;
    }
  },
  load(url, context, next) {
    if (!url.endsWith('.json')) return next(url, context);
    return {
      format: 'module',
      source: `export default ${readFileSync(fileURLToPath(url), 'utf8')}`,
      shortCircuit: true,
    };
  },
});
