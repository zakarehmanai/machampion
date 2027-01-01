'use client';

import { useState } from 'react';
import { EMPTY_ADDRESS, deliversFree, type AddressField, type DeliveryAddress } from '@/lib/deliveryAddress';
import { listText } from '@/lib/format';
import { site } from '@/lib/site';

interface Props {
  /** Ends every id, because the PayPal and the USDT form can both be open. */
  form: string;
  value: DeliveryAddress;
  onChange: (value: DeliveryAddress) => void;
  /** The field that stopped the form from being sent, and why. */
  problem: { field: string; message: string } | null;
  fieldClass: string;
  labelClass: string;
}

const OTHER = 'other';

/** Name and address for the parcel. Browsers can fill all of it in by themselves. */
export default function DeliveryAddressFields({
  form,
  value,
  onChange,
  problem,
  fieldClass,
  labelClass,
}: Props) {
  const [elsewhere, setElsewhere] = useState(value.country !== '' && !deliversFree(value.country));
  const { freeTo, freeToCodes } = site.shipping;

  /** What every field needs: its id, its value, and its message when it is the one that is missing. */
  const bind = (field: AddressField) => ({
    id: `mp-${field}-${form}`,
    value: value[field],
    onChange: (e: { target: { value: string } }) => onChange({ ...value, [field]: e.target.value }),
    'aria-invalid': problem?.field === field,
    'aria-describedby': problem?.field === field ? `mp-${field}-${form}-missing` : undefined,
    className: fieldClass,
  });
  const label = (field: AddressField, text: string, optional = false) => (
    <label htmlFor={`mp-${field}-${form}`} className={labelClass}>
      {text}
      {optional && ' (optional)'}
    </label>
  );
  const message = (field: AddressField) =>
    problem?.field === field && (
      <p id={`mp-${field}-${form}-missing`} role="alert" className="mt-1.5 text-sm text-link">
        {problem.message}
      </p>
    );

  return (
    <fieldset className="border-t border-line pt-5">
      <legend className="float-left mb-4 font-body text-sm font-semibold text-ink">
        Where should we send it?
      </legend>

      <div className="clear-both grid grid-cols-[minmax(0,1fr)] gap-4">
        <div>
          {label('name', 'Full name')}
          <input {...bind('name')} autoComplete="shipping name" />
          {message('name')}
        </div>

        <div>
          <label htmlFor={elsewhere ? `mp-place-${form}` : `mp-country-${form}`} className={labelClass}>
            Country
          </label>
          <select
            {...bind('country')}
            id={elsewhere ? `mp-place-${form}` : `mp-country-${form}`}
            autoComplete="shipping country"
            // Browsers indent the text of a select by 4px.
            className={`${fieldClass} pl-3`}
            value={elsewhere ? OTHER : (freeToCodes[freeTo.indexOf(value.country)] ?? '')}
            onChange={(e) => {
              const other = e.target.value === OTHER;
              setElsewhere(other);
              onChange({
                ...value,
                country: other ? EMPTY_ADDRESS.country : (freeTo[freeToCodes.indexOf(e.target.value)] ?? ''),
              });
            }}
          >
            <option value="">Choose a country</option>
            {freeTo.map((name, i) => (
              <option key={name} value={freeToCodes[i]}>
                {name}
              </option>
            ))}
            {site.shipping.worldwide && <option value={OTHER}>Another country</option>}
          </select>
          {!elsewhere && message('country')}
        </div>

        {elsewhere && (
          <div>
            {label('country', 'Which country?')}
            <input {...bind('country')} autoComplete="shipping country-name" />
            {message('country')}
            <p className="mt-1.5 text-2xs leading-relaxed text-muted">
              Free delivery covers the {listText(freeTo)} only. If we have not given you a delivery
              price yet, we will write to you about it.
            </p>
          </div>
        )}

        <div>
          {label('street', 'Street and house number')}
          <textarea
            {...bind('street')}
            rows={2}
            autoComplete="shipping street-address"
            className={`${fieldClass} block`}
          />
          {message('street')}
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            {label('city', 'Town or city')}
            <input {...bind('city')} autoComplete="shipping address-level2" />
            {message('city')}
          </div>
          <div>
            {label('postcode', 'ZIP or postcode', elsewhere)}
            <input {...bind('postcode')} autoComplete="shipping postal-code" />
            {message('postcode')}
          </div>
        </div>

        <div>
          {label('region', 'State or region', true)}
          <input {...bind('region')} autoComplete="shipping address-level1" />
        </div>
      </div>
    </fieldset>
  );
}
