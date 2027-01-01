/**
 * The specification table on a product page.
 *
 * A row appears only when we hold the fact. Nothing here is a default or a
 * guess: a wrong spec on a made-to-order product is a refund, and a missing one
 * is a question on WhatsApp.
 *
 * Plate thickness and builds come from the builds on sale rather than being
 * typed in twice, so the table cannot disagree with the prices beside it.
 */

import type { Product, ProductSpecs } from './types';
import { thicknesses } from './card';
import { listText } from './format';
import { getEngravingConfig, getVariantGroups } from './variants';

/** Blank, or one of the "TODO: confirm" markers left in early seed data. */
function known(value: string | undefined | null): value is string {
  return typeof value === 'string' && value.trim() !== '' && !value.startsWith('TODO');
}

/** What can be typed in through the admin panel, besides the number of plates. */
export const SPEC_FIELDS: { key: Exclude<keyof ProductSpecs, 'plateCount'>; label: string; example: string }[] = [
  { key: 'plateMaterial', label: 'Plate metal', example: 'Brass (2mm build)' },
  { key: 'plateThickness', label: 'Plate thickness', example: 'Empty: taken from the builds above' },
  { key: 'plating', label: 'Finish', example: '24K gold finish' },
  { key: 'stones', label: 'Stones', example: 'Red and clear stones, or None' },
  { key: 'leatherType', label: 'Strap', example: 'Leather with a tooled border' },
  { key: 'leatherColour', label: 'Strap colour in the photos', example: 'Black' },
  { key: 'strapDetails', label: 'Strap details', example: 'White stitching, blank nameplate' },
  { key: 'weight', label: 'Weight', example: 'Only if you have weighed this belt' },
  { key: 'size', label: 'Size', example: 'Only if you have measured this belt' },
];

/** Specs from a request: known fields only, tidied, with blanks and old "TODO" notes dropped. */
export function cleanSpecs(raw: unknown): ProductSpecs {
  const input = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
  const specs: ProductSpecs = {};
  for (const { key } of SPEC_FIELDS) {
    const value = input[key];
    if (typeof value === 'string' && known(value)) specs[key] = value.trim().slice(0, 200);
  }
  const plates = Math.floor(Number(input.plateCount));
  if (plates >= 1 && plates <= 30) specs.plateCount = plates;
  return specs;
}

export function plateCountText(count: number): string {
  if (count <= 1) return '1 centre plate';
  const sides = count - 1;
  return `${count} (centre plate and ${sides} side plate${sides === 1 ? '' : 's'})`;
}

export function thicknessText(product: Product): string | null {
  if (known(product.specs.plateThickness)) return product.specs.plateThickness;
  const mm = thicknesses(product).map((t) => `${t}mm`);
  if (mm.length === 0) return null;
  return mm.length === 1 ? mm[0]! : `${listText(mm, 'or')}, depending on the build you choose`;
}

export function specRows(product: Product): [label: string, value: string][] {
  const s = product.specs;
  const builds = (product.variants ?? []).map((v) => v.name);
  const sizes = getVariantGroups().find((g) => g.id === 'size')?.options ?? [];
  const colours = getVariantGroups().find((g) => g.id === 'leatherColour')?.options ?? [];
  const engraving = getEngravingConfig();

  const rows: [string, string | null | undefined][] = [
    ['Plates', typeof s.plateCount === 'number' ? plateCountText(s.plateCount) : null],
    ['Plate metal', s.plateMaterial],
    ['Plate thickness', thicknessText(product)],
    ['Builds', builds.length > 0 ? listText(builds, 'or') : null],
    ['Finish', s.plating],
    ['Stones', s.stones],
    ['Strap', s.leatherType],
    ['Strap in the photos', s.leatherColour],
    ['Strap details', s.strapDetails],
    ['Strap colours to choose from', listText(colours.filter((c) => c.swatch).map((c) => c.label))],
    ['Strap sizes', listText(sizes.map((o) => (o.id === 'mini' ? `${o.label} (display size)` : o.label)))],
    ['Nameplate engraving', `Up to ${engraving.maxLength} characters`],
    ['Weight', s.weight],
    ['Size', s.size],
  ];

  return rows.filter((row): row is [string, string] => known(row[1]));
}
