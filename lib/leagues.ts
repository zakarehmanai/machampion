import type { LeagueCollection } from './types';

/**
 * League/sport collections. lib/collectionCounts.ts keeps a sport out of the
 * menus until it has belts on the shelf or is marked `madeToOrder`.
 *
 * Kept free of runtime imports (the one above is type-only and is erased), so
 * plain Node scripts such as scripts/tidy-collections.ts can import it — they
 * cannot resolve the app's "@/" path alias. lib/tiers.ts re-exports it, so
 * existing imports are unchanged.
 */
export const LEAGUE_COLLECTIONS: LeagueCollection[] = [
  { id: 'nfl', name: 'Football', slug: 'football-championship-belts', blurb: 'Team, league and season champions', madeToOrder: true },
  { id: 'nba', name: 'Basketball', slug: 'basketball-championship-belts', blurb: 'Court championship and league belts' },
  { id: 'nhl', name: 'Hockey', slug: 'hockey-championship-belts', blurb: 'Ice league and tournament belts' },
  { id: 'mlb', name: 'Baseball', slug: 'baseball-championship-belts', blurb: 'Diamond league and season belts' },
  { id: 'wrestling', name: 'Wrestling', slug: 'wrestling-championship-belts', blurb: 'Classic and modern title designs' },
  { id: 'boxing', name: 'Boxing', slug: 'boxing-championship-belts', blurb: 'Fight nights, gyms and leagues', madeToOrder: true },
  { id: 'mma', name: 'MMA', slug: 'mma-championship-belts', blurb: 'Promotions and grappling events', madeToOrder: true },
  { id: 'fantasy', name: 'Fantasy League', slug: 'fantasy-league-belts', blurb: 'A trophy the winner can wear', madeToOrder: true },
];
