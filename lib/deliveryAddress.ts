import { site } from './site';

/**
 * Where a paid belt is sent.
 *
 * The checkout did not ask for this until January 2027. It took the payment,
 * told the customer that nothing else was needed, and left the owner to write
 * to every buyer before a belt could be posted.
 *
 * Shared by the payment form and the server. The full address is shown only in
 * the admin panel. See `addressHint` for what the customer's order page shows.
 */
export interface DeliveryAddress {
  name: string;
  street: string;
  city: string;
  region: string;
  postcode: string;
  country: string;
}

export type AddressField = keyof DeliveryAddress;

export const EMPTY_ADDRESS: DeliveryAddress = {
  name: '',
  street: '',
  city: '',
  region: '',
  postcode: '',
  country: '',
};

const LONGEST: Record<AddressField, number> = {
  name: 120,
  street: 240,
  city: 120,
  region: 120,
  postcode: 24,
  country: 80,
};

/** One of the countries we deliver to for free. */
export const deliversFree = (country: string): boolean => site.shipping.freeTo.includes(country);

/**
 * The first field that still has to be filled in, and what to say about it.
 *
 * Only the form insists on this. The server saves whatever arrives, because by
 * then the customer has paid, and an order with half an address is better than
 * a lost one.
 */
export function missingInAddress(
  address: DeliveryAddress
): { field: AddressField; message: string } | null {
  const short = (field: AddressField, least: number) => address[field].trim().length < least;

  if (short('name', 2)) return { field: 'name', message: 'Add the name to put on the parcel.' };
  if (short('country', 2)) return { field: 'country', message: 'Choose the country the belt goes to.' };
  if (short('street', 4)) return { field: 'street', message: 'Add the street and house number.' };
  if (short('city', 2)) return { field: 'city', message: 'Add the town or city.' };
  // The USA, Canada and the UK all use them. Some other countries do not.
  if (deliversFree(address.country) && short('postcode', 3)) {
    return { field: 'postcode', message: 'Add the ZIP code or postcode.' };
  }
  return null;
}

/** Cleans what a browser or PayPal sent. Null when there is no address in it. */
export function readAddress(raw: unknown): DeliveryAddress | null {
  if (!raw || typeof raw !== 'object') return null;

  const address = { ...EMPTY_ADDRESS };
  for (const field of Object.keys(LONGEST) as AddressField[]) {
    const value = (raw as Record<string, unknown>)[field];
    if (typeof value === 'string') {
      address[field] = value
        .split(/\r?\n/)
        .map((line) => line.replace(/\s+/g, ' ').trim())
        .filter(Boolean)
        .join('\n')
        .slice(0, LONGEST[field]);
    }
  }
  return address.street || address.city ? address : null;
}

/** The address as written on a parcel, one entry for each line. */
export function addressLines(address: DeliveryAddress): string[] {
  return [
    address.name,
    ...address.street.split('\n'),
    [address.city, address.region, address.postcode].filter(Boolean).join(', '),
    address.country,
  ].filter(Boolean);
}

/** Town and country: enough for a customer to spot a mistake, no use to a stranger. */
export const addressHint = (address: DeliveryAddress): string =>
  [address.city, address.country].filter(Boolean).join(', ');
