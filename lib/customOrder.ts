/**
 * Option vocabulary for the custom order form.
 *
 * Shared by the form and the API so the server validates against exactly the
 * list the customer was shown. A free-text spec would let anyone submit "8mm
 * platinum" and turn an order into a dispute.
 *
 * These are OUR builds, not a competitor's menu. Advertising a thickness we may
 * not be able to cut is how you end up refunding a belt you already made.
 */

export interface OptionGroupDef {
  id: string;
  label: string;
  options: string[];
  /** Adds a "not sure" choice. Most customers genuinely are not. */
  allowUnsure?: boolean;
}

export const UNSURE = 'Not sure, please advise';

/*
 * Vercel refuses a request over 4.5 MB before our code runs, and the customer
 * would see a bare error page. The form used to promise 8 MB.
 */
export const MAX_DESIGN_BYTES = 4 * 1024 * 1024;

export const MAX_QUANTITY = 500;

export const CUSTOM_ORDER_GROUPS: OptionGroupDef[] = [
  {
    id: 'material',
    label: 'Plate metal',
    options: ['Brass', 'Zinc (deep etched)', 'HD & CNC'],
    allowUnsure: true,
  },
  {
    id: 'thickness',
    label: 'Plate thickness',
    options: ['2mm', '4mm', '6mm'],
    allowUnsure: true,
  },
  {
    id: 'plating',
    label: 'Finish',
    options: ['24K Gold', 'Silver / Nickel', 'Dual gold + silver'],
    allowUnsure: true,
  },
  {
    id: 'stacking',
    label: 'Layers',
    options: ['Single layer', 'Double layer', 'Triple layer', 'Quadruple layer'],
    allowUnsure: true,
  },
  {
    id: 'plates',
    label: 'Number of plates',
    options: ['1 (centre only)', '3 plates', '5 plates', '7 plates'],
    allowUnsure: true,
  },
  {
    id: 'strap',
    label: 'Strap size',
    options: ['Adult', 'Kids', 'Mini / display'],
    allowUnsure: true,
  },
];

/** Every value the server will accept for a group, including "not sure". */
export function allowedValues(group: OptionGroupDef): string[] {
  return group.allowUnsure ? [...group.options, UNSURE] : group.options;
}

/**
 * Validates a submitted selection and returns it as label/value pairs.
 *
 * Unknown groups and unknown values are dropped rather than rejected: a
 * half-recognised spec is still a lead worth having, and the free-text
 * instructions carry anything we did not model.
 */
export function describeSelection(raw: Record<string, string>): [string, string][] {
  const described: [string, string][] = [];

  for (const group of CUSTOM_ORDER_GROUPS) {
    const value = raw[group.id];
    if (!value) continue;
    if (!allowedValues(group).includes(value)) continue;
    described.push([group.label, value]);
  }

  return described;
}

/** A whole number of belts from 1 to the limit, or null when left blank or unreadable. */
export function parseQuantity(raw: string): number | null {
  const n = Math.floor(Number(raw));
  return Number.isFinite(n) && n >= 1 ? Math.min(n, MAX_QUANTITY) : null;
}

/** A real calendar date as yyyy-mm-dd, or null. */
export function parseDate(raw: string): string | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(raw)) return null;
  const date = new Date(`${raw}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(raw) ? raw : null;
}
