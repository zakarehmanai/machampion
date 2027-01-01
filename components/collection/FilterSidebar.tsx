'use client';

import type { FilterGroup, FilterKey, Filters } from '@/lib/filters';

interface Props {
  groups: FilterGroup[];
  filters: Filters;
  onToggle: (key: FilterKey, id: string) => void;
}

/** Filter checkboxes. Only options with belts behind them are ever passed in. */
export default function FilterSidebar({ groups, filters, onToggle }: Props) {
  return (
    <div className="flex flex-col">
      {groups.map((group) => (
        <fieldset key={group.key} className="border-b border-line py-5 first:pt-0 last:border-0">
          <legend className="float-left mb-3 w-full font-body text-sm font-semibold text-ink">
            {group.legend}
          </legend>
          <div className="clear-both flex flex-col">
            {group.options.map((option) => (
              <label
                key={option.id}
                className="flex cursor-pointer items-center gap-3 py-1.5 text-sm text-muted transition-colors hover:text-ink has-checked:text-ink"
              >
                <input
                  type="checkbox"
                  checked={filters[group.key].includes(option.id)}
                  onChange={() => onToggle(group.key, option.id)}
                  className="h-4 w-4 shrink-0 accent-primary"
                />
                <span className="flex-1">{option.label}</span>
                <span className="text-xs tabular-nums text-subtle">{option.count}</span>
              </label>
            ))}
          </div>
        </fieldset>
      ))}
    </div>
  );
}
