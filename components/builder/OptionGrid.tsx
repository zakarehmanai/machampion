'use client';

import type { ReactNode } from 'react';
import type { Option } from '@/lib/builder';

interface Props<T extends string | number> {
  legend: string;
  /** One line under the legend, when the choice needs explaining. */
  hint?: string;
  name: string;
  items: (Option<T> & { picture?: ReactNode; note?: string })[];
  value: T;
  onChange: (id: T) => void;
  /** Tailwind grid columns. Two across on a phone, which halves the scrolling. */
  columns?: string;
}

/**
 * Radio group rendered as selectable cards.
 *
 * Real <input type="radio"> under the surface, so arrow keys move between
 * options and the group is announced with its legend.
 */
export default function OptionGrid<T extends string | number>({
  legend,
  hint,
  name,
  items,
  value,
  onChange,
  columns = 'grid-cols-2 sm:grid-cols-3',
}: Props<T>) {
  return (
    <fieldset className="min-w-0">
      <legend className="text-base font-semibold text-ink">{legend}</legend>
      {hint && <p className="mt-1 text-sm leading-relaxed text-muted">{hint}</p>}

      <div className={`mt-3 grid gap-2.5 sm:gap-3 ${columns}`}>
        {items.map((item) => {
          const checked = item.id === value;
          const id = `${name}-${item.id}`;

          return (
            <div key={String(item.id)} className="min-w-0">
              <input
                type="radio"
                id={id}
                name={name}
                checked={checked}
                onChange={() => onChange(item.id)}
                className="peer sr-only"
              />
              <label
                htmlFor={id}
                className={`flex h-full cursor-pointer flex-col rounded-plate border p-3 transition-colors peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-focus sm:p-3.5 ${
                  checked
                    ? 'border-primary bg-primary/5 ring-1 ring-primary'
                    : 'border-subtle/40 bg-surface hover:border-subtle'
                }`}
              >
                {item.picture}
                <span className="flex items-center gap-2.5">
                  {item.swatch && (
                    <span
                      aria-hidden="true"
                      className="h-6 w-6 shrink-0 rounded-full border border-subtle/50"
                      style={{
                        background:
                          item.swatch === 'transparent'
                            ? 'repeating-linear-gradient(45deg, var(--color-line) 0 4px, transparent 4px 8px)'
                            : item.swatch,
                      }}
                    />
                  )}
                  <span className={`text-sm font-semibold leading-tight ${checked ? 'text-link' : 'text-ink'}`}>
                    {item.name}
                  </span>
                </span>
                {item.blurb && <span className="mt-1 text-xs leading-snug text-muted">{item.blurb}</span>}
                {item.note && <span className="mt-auto pt-2 text-sm font-semibold text-ink">{item.note}</span>}
              </label>
            </div>
          );
        })}
      </div>
    </fieldset>
  );
}
