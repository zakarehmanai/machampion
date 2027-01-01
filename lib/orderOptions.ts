import { cleanLine } from './support/sanitize';

const MAX_LINES = 12;
const MAX_LINE_LENGTH = 160;

/**
 * What the customer chose for one belt, as the lines the owner reads to make
 * it: "Strap size: Adult", "Leather colour: Oxblood", "Engraving: …".
 *
 * These come from the browser, so they are cleaned and kept short, and they
 * never touch a price. The build line is left out once the shop has matched
 * the build itself: that name comes from the catalogue, and a page must not be
 * able to say "6mm" under a belt that was paid for as 2mm.
 */
export function chosenOptions(raw: unknown, buildLabel: string | null): string[] {
  if (!Array.isArray(raw)) return [];

  const isBuild = (line: string) => {
    const label = line.split(':')[0]!.trim().toLowerCase();
    return buildLabel !== null && (label === 'build' || label === buildLabel.toLowerCase());
  };

  return raw
    .slice(0, MAX_LINES)
    .filter((line): line is string => typeof line === 'string')
    .map((line) => cleanLine(line, MAX_LINE_LENGTH))
    .filter((line) => line !== '' && !isBuild(line));
}
