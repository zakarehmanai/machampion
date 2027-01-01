import type { BuildPrice } from '@/lib/builds';
import { formatPrice } from '@/lib/format';

/** What each build is, in words. Builds missing here show their name and price only. */
const ABOUT: Record<string, { what: string; suits: string }> = {
  '2mm Brass': { what: 'Solid brass, etched', suits: 'Gifts, costumes, children, first belts' },
  '4mm Standard': { what: 'Twice as thick, with a deeper etch', suits: 'Display and regular wear on a budget' },
  '4mm CNC': { what: 'Cut by machine from solid metal', suits: 'Wearing at events, on camera' },
  '6mm CNC': { what: 'Machine-cut, with the deepest standard detail', suits: 'Collectors, title matches, display cases' },
  Stacked: { what: 'Separate cut layers mounted on each other', suits: 'Designs with a raised globe, crown or emblem' },
  '10mm CNC': { what: 'Extra-thick, machine-cut', suits: 'Display pieces' },
  '16mm CNC': { what: 'Extra-thick, machine-cut', suits: 'Display pieces' },
  '20mm CNC': { what: 'The thickest plate we cut', suits: 'Display pieces' },
};

/** Folds the three stacked builds into one row and leaves out one-off builds. */
function rows(builds: BuildPrice[]): BuildPrice[] {
  const stacked = builds.filter((b) => b.name.endsWith('Stacked'));
  const plain = builds.filter((b) => !b.name.endsWith('Stacked') && b.name in ABOUT);
  const merged: BuildPrice[] = stacked.length
    ? [
        {
          name: 'Stacked',
          min: Math.min(...stacked.map((b) => b.min)),
          max: Math.max(...stacked.map((b) => b.max)),
          belts: stacked.reduce((n, b) => n + b.belts, 0),
          currency: stacked[0]!.currency,
        },
      ]
    : [];
  return [...plain, ...merged].sort((a, b) => a.min - b.min);
}

interface Props {
  builds: BuildPrice[];
  caption: string;
}

/**
 * Each build with its real price range across the shop.
 *
 * Read from the belts on sale, so it can never disagree with a product page.
 * A list on phones and a table from `sm`, which keeps the page from scrolling
 * sideways.
 */
export default function BuildPriceTable({ builds, caption }: Props) {
  const list = rows(builds);
  if (list.length === 0) return null;

  return (
    <div className="border-plate overflow-hidden rounded-plate bg-surface">
      <table className="w-full text-left text-sm">
        <caption className="sr-only">{caption}</caption>
        <thead className="hidden sm:table-header-group">
          <tr className="border-b border-line text-xs text-subtle">
            <th scope="col" className="px-5 py-3 font-semibold">Build</th>
            <th scope="col" className="px-5 py-3 font-semibold">What it is</th>
            <th scope="col" className="px-5 py-3 font-semibold">Suits</th>
            <th scope="col" className="px-5 py-3 text-right font-semibold">Price</th>
          </tr>
        </thead>
        <tbody>
          {list.map((b) => (
            <tr key={b.name} className="grid grid-cols-[1fr_auto] gap-x-4 border-b border-line/60 px-5 py-4 last:border-0 sm:table-row sm:p-0">
              <th scope="row" className="font-semibold text-ink sm:px-5 sm:py-3.5">{b.name}</th>
              <td className="order-3 col-span-2 mt-1 text-muted sm:table-cell sm:px-5 sm:py-3.5">{ABOUT[b.name]?.what}</td>
              <td className="order-4 col-span-2 text-muted sm:table-cell sm:px-5 sm:py-3.5">{ABOUT[b.name]?.suits}</td>
              <td className="text-right font-semibold tabular-nums text-ink sm:table-cell sm:whitespace-nowrap sm:px-5 sm:py-3.5">
                {b.min === b.max
                  ? formatPrice(b.min, b.currency)
                  : `${formatPrice(b.min, b.currency)} to ${formatPrice(b.max, b.currency)}`}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
