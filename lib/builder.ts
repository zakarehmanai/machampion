/**
 * Belt Builder: options, state and the guide price.
 *
 * There is no running total. The old one added up figures nobody had confirmed
 * and ignored plate count, size and artwork, so the number on screen was not a
 * price of anything. What the builder shows now is a fact: what the designs in
 * the shop start at in the chosen build. The real price is the written quote.
 *
 * Shared with the server, which checks a submitted design against these same
 * lists. Keep it free of browser-only code outside the storage functions.
 */

import { formatPrice } from './format';

export type SilhouetteId =
  | 'classic-oval'
  | 'winged'
  | 'domed-globe'
  | 'modern-faceted'
  | 'boxing-round'
  | 'fantasy';

export type BuildId = '2mm-brass' | '4mm-standard' | '4mm-cnc' | '6mm-cnc' | 'unsure';
export type FinishId = 'gold' | 'silver' | 'two-tone';
export type PlateCount = 1 | 3 | 5 | 7;
/** Strap size only. Plate thickness is part of the build. */
export type BuildSizeId = 'adult' | 'kids' | 'mini';
export type LeatherId = 'black' | 'oxblood' | 'brown' | 'white' | 'blue' | 'red';
export type StitchId = 'matching' | 'gold' | 'white' | 'black' | 'red';

export interface Option<T extends string | number> {
  id: T;
  name: string;
  blurb?: string;
  swatch?: string;
}

export const SILHOUETTES: Option<SilhouetteId>[] = [
  { id: 'classic-oval', name: 'Classic oval', blurb: 'The traditional title shape' },
  { id: 'winged', name: 'Winged', blurb: 'Wide, flared shoulders' },
  { id: 'domed-globe', name: 'Domed', blurb: 'Arched top, flat base' },
  { id: 'modern-faceted', name: 'Modern', blurb: 'Straight, angled edges' },
  { id: 'boxing-round', name: 'Round', blurb: 'A full circle, the boxing shape' },
  { id: 'fantasy', name: 'Pointed', blurb: 'Ornate points for league belts' },
];

/** The names match the builds sold in the shop, which is where guide prices come from. */
export const BUILDS: Option<BuildId>[] = [
  { id: '2mm-brass', name: '2mm Brass', blurb: 'The lightest. Etched brass.' },
  { id: '4mm-standard', name: '4mm Standard', blurb: 'Twice as thick, with a deeper etch.' },
  { id: '4mm-cnc', name: '4mm CNC', blurb: 'Cut by machine from solid metal.' },
  { id: '6mm-cnc', name: '6mm CNC', blurb: 'Machine-cut, with the deepest detail.' },
  { id: 'unsure', name: 'Not sure yet', blurb: 'We will suggest one with your quote.' },
];

export const FINISHES: Option<FinishId>[] = [
  { id: 'gold', name: 'Gold', swatch: '#c9962e' },
  { id: 'silver', name: 'Silver', swatch: '#b9bfc4' },
  { id: 'two-tone', name: 'Gold and silver', swatch: 'linear-gradient(135deg, #c9962e 50%, #c3c8cc 50%)' },
];

export const PLATE_COUNTS: Option<PlateCount>[] = [
  { id: 1, name: '1 plate', blurb: 'Centre only' },
  { id: 3, name: '3 plates', blurb: 'Centre and 2 sides' },
  { id: 5, name: '5 plates', blurb: 'Centre and 4 sides' },
  { id: 7, name: '7 plates', blurb: 'Centre and 6 sides' },
];

export const BUILD_SIZES: Option<BuildSizeId>[] = [
  { id: 'adult', name: 'Adult', blurb: 'Standard adult strap' },
  { id: 'kids', name: 'Kids', blurb: 'Made for children' },
  { id: 'mini', name: 'Mini', blurb: 'For a shelf or desk, not for wearing' },
];

export const LEATHERS: Option<LeatherId>[] = [
  { id: 'black', name: 'Black', swatch: '#141210' },
  { id: 'oxblood', name: 'Oxblood', swatch: '#5e141c' },
  { id: 'brown', name: 'Brown', swatch: '#5a3921' },
  { id: 'white', name: 'White', swatch: '#e8e3d9' },
  { id: 'blue', name: 'Blue', swatch: '#1b3a6b' },
  { id: 'red', name: 'Red', swatch: '#8c1c1c' },
];

export const STITCHES: Option<StitchId>[] = [
  { id: 'matching', name: 'Matching', swatch: 'transparent' },
  { id: 'gold', name: 'Gold', swatch: '#c9962e' },
  { id: 'white', name: 'White', swatch: '#efe9dd' },
  { id: 'black', name: 'Black', swatch: '#100e0c' },
  { id: 'red', name: 'Red', swatch: '#9e1f1f' },
];

export const ENGRAVING_MAX = 24;

/** What we remember about an attached file. The file itself stays in memory. */
export interface ArtworkMeta {
  name: string;
  type: string;
  size: number;
  /** Address of the picture in this tab. Gone after a reload. */
  previewUrl?: string;
}

export interface BuildState {
  silhouette: SilhouetteId;
  build: BuildId;
  finish: FinishId;
  plateCount: PlateCount;
  size: BuildSizeId;
  leather: LeatherId;
  stitch: StitchId;
  engraving: string;
  artwork: ArtworkMeta | null;
}

export const DEFAULT_BUILD: BuildState = {
  silhouette: 'classic-oval',
  build: '4mm-standard',
  finish: 'gold',
  plateCount: 5,
  size: 'adult',
  leather: 'black',
  stitch: 'matching',
  engraving: '',
  artwork: null,
};

/* -- Guide price ---------------------------------------------------------- */

/** Lowest shop price of each build, by build name. Made on the server from the belts on sale. */
export interface GuidePrices {
  currency: string;
  from: Record<string, number>;
}

/** "from $270", a range while the build is undecided, or null if nothing is on sale. */
export function guidePrice(build: BuildId, prices: GuidePrices): string | null {
  const known = BUILDS.flatMap((b) => prices.from[b.name] ?? []);
  if (build === 'unsure') {
    if (known.length === 0) return null;
    return `${formatPrice(Math.min(...known), prices.currency)} to ${formatPrice(Math.max(...known), prices.currency)}`;
  }
  const from = prices.from[nameOf(BUILDS, build)];
  return from === undefined ? null : `from ${formatPrice(from, prices.currency)}`;
}

/* -- Reading and describing a design -------------------------------------- */

export const nameOf = <T extends string | number>(list: Option<T>[], id: T): string =>
  list.find((o) => o.id === id)?.name ?? String(id);

/** Builds saved before the metal and the finish became separate choices. */
const OLD_MATERIALS: Record<string, Pick<BuildState, 'build' | 'finish'>> = {
  brass: { build: '2mm-brass', finish: 'gold' },
  zinc: { build: '4mm-standard', finish: 'silver' },
  '24k-gold': { build: '4mm-standard', finish: 'gold' },
  cnc: { build: '4mm-cnc', finish: 'gold' },
};

/**
 * A design from storage or from a request, with anything we do not offer
 * replaced by the default. Without this an old or edited value reached the
 * preview and crashed the page.
 */
export function parseBuild(input: unknown): BuildState {
  const raw = (input && typeof input === 'object' ? input : {}) as Record<string, unknown>;
  const base = { ...DEFAULT_BUILD, ...OLD_MATERIALS[String(raw.plateMaterial)] };

  const pick = <T extends string | number>(list: Option<T>[], value: unknown, fallback: T): T =>
    list.find((o) => o.id === value)?.id ?? fallback;

  const art = raw.artwork as Partial<ArtworkMeta> | null | undefined;
  return {
    silhouette: pick(SILHOUETTES, raw.silhouette, base.silhouette),
    build: pick(BUILDS, raw.build, base.build),
    finish: pick(FINISHES, raw.finish, base.finish),
    plateCount: pick(PLATE_COUNTS, raw.plateCount, base.plateCount),
    size: pick(BUILD_SIZES, raw.size, base.size),
    leather: pick(LEATHERS, raw.leather, base.leather),
    stitch: pick(STITCHES, raw.stitch, base.stitch),
    engraving: typeof raw.engraving === 'string' ? raw.engraving.slice(0, ENGRAVING_MAX) : '',
    artwork:
      art && typeof art.name === 'string'
        ? { name: art.name.slice(0, 120), type: String(art.type ?? ''), size: Number(art.size) || 0 }
        : null,
  };
}

/** The design in words, used by the review step, the quote request and the admin panel. */
export function describeBuild(build: BuildState): [label: string, value: string][] {
  return [
    ['Shape', nameOf(SILHOUETTES, build.silhouette)],
    ['Build', nameOf(BUILDS, build.build)],
    ['Finish', nameOf(FINISHES, build.finish)],
    ['Plates', nameOf(PLATE_COUNTS, build.plateCount)],
    ['Strap size', nameOf(BUILD_SIZES, build.size)],
    ['Leather', nameOf(LEATHERS, build.leather)],
    ['Stitching', nameOf(STITCHES, build.stitch)],
    ['Artwork', build.artwork ? build.artwork.name : 'None attached'],
    ['Nameplate', build.engraving.trim() || 'Blank'],
  ];
}

/* -- Persistence ---------------------------------------------------------- */

const STORAGE_KEY = 'ma-build';

/**
 * Saves the design without the artwork itself. A 5MB picture would overflow
 * the browser's storage and lose everything, so only the file's name is kept
 * and the customer is asked to attach it again after a reload.
 */
export function saveBuild(build: BuildState): void {
  try {
    const artwork = build.artwork && {
      name: build.artwork.name,
      type: build.artwork.type,
      size: build.artwork.size,
    };
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...build, artwork }));
  } catch {
    // Storage full or unavailable: the design stays in memory, which is fine.
  }
}

export function loadBuild(): BuildState | null {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    return raw ? parseBuild(JSON.parse(raw)) : null;
  } catch {
    return null;
  }
}

export function clearBuild(): void {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    /* no-op */
  }
}
