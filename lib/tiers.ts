/**
 * Material tier access. Same boundary rules as `lib/products.ts`.
 *
 * NOTE: a tier with `confirmed: false` has a draft price floor (see `meta` in
 * data/tiers.json), not a client-supplied business fact. `hasUnconfirmedPricing()`
 * exists so the UI can mark them honestly rather than presenting drafts as final.
 *
 * Browser code that only needs the sports list imports ./leagues instead, so
 * the tier table is not sent to every visitor.
 */

import raw from '@/data/tiers.json';
import type { MaterialTier } from './types';

async function loadTiers(): Promise<MaterialTier[]> {
  return (raw.tiers as unknown as MaterialTier[]).slice().sort((a, b) => a.order - b.order);
}

export async function getMaterialTiers(): Promise<MaterialTier[]> {
  return loadTiers();
}

export async function getTierBySlug(slug: string): Promise<MaterialTier | null> {
  const tiers = await loadTiers();
  return tiers.find((t) => t.slug === slug) ?? null;
}

/** True while any floor is still a draft. Drives the "indicative pricing" note. */
export async function hasUnconfirmedPricing(): Promise<boolean> {
  const tiers = await loadTiers();
  return tiers.some((t) => !t.confirmed);
}

/**
 * League/sport collections. These are navigational routes that exist ahead of
 * inventory — each renders an honest empty state until products land.
 */
/**
 * The catch-all shelf listing every purchasable belt. Lives here rather than in
 * the route file so components can link to it without importing a page module.
 */
export const ALL_BELTS_SLUG = 'all-championship-belts';

export { LEAGUE_COLLECTIONS } from './leagues';
