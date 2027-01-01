'use client';

import { MAX_QUANTITY } from '@/lib/customOrder';

export interface RequestDetails {
  name: string;
  email: string;
  phone: string;
  country: string;
  quantity: string;
  neededBy: string;
  budget: string;
  instructions: string;
}

export const EMPTY_DETAILS: RequestDetails = {
  name: '',
  email: '',
  phone: '',
  country: '',
  quantity: '1',
  neededBy: '',
  budget: '',
  instructions: '',
};

const FIELD =
  'w-full rounded-plate border border-subtle/40 bg-surface px-4 py-3 font-body text-base text-ink placeholder:text-subtle/70 focus:border-primary focus:outline-none';
const LABEL = 'mb-1.5 block text-sm font-semibold text-ink';
const OPTIONAL = <span className="font-normal text-subtle"> (optional)</span>;

interface Props {
  value: RequestDetails;
  onChange: (value: RequestDetails) => void;
  notesPlaceholder?: string;
}

/** Who is asking, how many belts and by when. Shared by both ways of starting a custom belt. */
export default function RequestFields({ value, onChange, notesPlaceholder }: Props) {
  const set = (key: keyof RequestDetails) => (e: { target: { value: string } }) =>
    onChange({ ...value, [key]: e.target.value });

  return (
    <div className="grid gap-5 sm:grid-cols-2">
      <div>
        <label htmlFor="rq-name" className={LABEL}>Your name</label>
        <input id="rq-name" required maxLength={120} autoComplete="name" value={value.name} onChange={set('name')} className={FIELD} />
      </div>
      <div>
        <label htmlFor="rq-email" className={LABEL}>Email</label>
        <input id="rq-email" type="email" required maxLength={160} autoComplete="email" value={value.email} onChange={set('email')} className={FIELD} />
      </div>
      <div>
        <label htmlFor="rq-phone" className={LABEL}>Phone or WhatsApp{OPTIONAL}</label>
        <input id="rq-phone" type="tel" maxLength={60} autoComplete="tel" value={value.phone} onChange={set('phone')} className={FIELD} />
      </div>
      <div>
        {/* Delivery is free to some countries only, so the price depends on where the belt goes. */}
        <label htmlFor="rq-country" className={LABEL}>Delivery country{OPTIONAL}</label>
        <input id="rq-country" maxLength={80} autoComplete="country-name" value={value.country} onChange={set('country')} className={FIELD} />
      </div>
      <div>
        <label htmlFor="rq-quantity" className={LABEL}>How many belts?</label>
        <input id="rq-quantity" type="number" inputMode="numeric" min={1} max={MAX_QUANTITY} value={value.quantity} onChange={set('quantity')} className={FIELD} />
      </div>
      <div>
        <label htmlFor="rq-date" className={LABEL}>Date you need it{OPTIONAL}</label>
        <input id="rq-date" type="date" value={value.neededBy} onChange={set('neededBy')} className={`${FIELD} min-h-[3.125rem]`} />
      </div>
      <div className="sm:col-span-2">
        <label htmlFor="rq-budget" className={LABEL}>Your budget in USD{OPTIONAL}</label>
        <input id="rq-budget" maxLength={60} value={value.budget} onChange={set('budget')} placeholder="For example 300 to 500" className={FIELD} />
      </div>
      <div className="sm:col-span-2">
        <label htmlFor="rq-notes" className={LABEL}>Anything else?{OPTIONAL}</label>
        <textarea id="rq-notes" rows={4} maxLength={4000} value={value.instructions} onChange={set('instructions')} placeholder={notesPlaceholder} className={FIELD} />
      </div>
    </div>
  );
}
