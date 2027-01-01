'use client';

import { useEffect, useState } from 'react';
import type { GuidePrices } from '@/lib/builder';
import BeltBuilder from './BeltBuilder';
import CustomOrderForm from './CustomOrderForm';

type Route = 'visual' | 'form';

const TABS: { id: Route; label: string; hint: string }[] = [
  { id: 'visual', label: 'Design it on screen', hint: 'Choose each part and watch it change' },
  { id: 'form', label: 'Send your own design', hint: 'Upload a logo, sketch or photo' },
];

/**
 * Two ways to reach the same place: a quote for a custom belt.
 *
 * The visual builder is first because seeing the belt change is what nobody
 * else offers. A customer holding a picture of the belt they want can send it
 * without clicking through the steps: link to /build?start=upload to open that.
 */
export default function BuildRouteSwitch({ prices }: { prices: GuidePrices }) {
  const [route, setRoute] = useState<Route>('visual');

  useEffect(() => {
    if (new URLSearchParams(window.location.search).get('start') === 'upload') setRoute('form');
  }, []);

  return (
    <div>
      <div role="tablist" aria-label="How to start your custom belt" className="grid grid-cols-2 gap-2.5">
        {TABS.map((tab) => {
          const active = route === tab.id;
          return (
            <button
              key={tab.id}
              id={`tab-${tab.id}`}
              type="button"
              role="tab"
              aria-selected={active}
              aria-controls="build-panel"
              onClick={() => setRoute(tab.id)}
              className={`rounded-plate border px-4 py-3.5 text-left transition-colors sm:px-5 ${
                active ? 'border-primary bg-primary/5 ring-1 ring-primary' : 'border-subtle/40 bg-surface hover:border-subtle'
              }`}
            >
              <span className={`block text-base font-semibold leading-tight ${active ? 'text-link' : 'text-ink'}`}>
                {tab.label}
              </span>
              <span className="mt-1 block text-sm leading-snug text-muted">{tab.hint}</span>
            </button>
          );
        })}
      </div>

      <div id="build-panel" role="tabpanel" aria-labelledby={`tab-${route}`} className="mt-6 sm:mt-8">
        {route === 'visual' ? <BeltBuilder prices={prices} /> : <CustomOrderForm />}
      </div>
    </div>
  );
}
