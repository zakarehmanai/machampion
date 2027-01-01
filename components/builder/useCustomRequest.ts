'use client';

import { useState } from 'react';
import { rememberOrder } from '@/lib/support/client';
import type { RequestDetails } from './RequestFields';

export interface SentRequest {
  reference: string;
  email: string;
  /** False when a file was attached but could not be stored. */
  artworkSaved: boolean;
}

/**
 * Sends a quote request, with the artwork, to the admin panel.
 *
 * `extra` is the part that differs between the builder and the upload form.
 */
export function useCustomRequest() {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [sent, setSent] = useState<SentRequest | null>(null);

  const send = async (details: RequestDetails, extra: Record<string, string>, design: File | null) => {
    if (busy) return false;
    setBusy(true);
    setError('');

    const form = new FormData();
    for (const [key, value] of Object.entries({ ...details, ...extra })) form.set(key, value);
    if (design) form.set('design', design);

    try {
      const res = await fetch('/api/custom-orders', { method: 'POST', body: form });
      if (res.status === 413) {
        setError('Your file is too large to send. Remove it, send the request, then send us the file on WhatsApp.');
        return false;
      }
      const data = (await res.json().catch(() => ({}))) as {
        reference?: string;
        token?: string | null;
        artworkSaved?: boolean;
        error?: string;
      };
      if (!res.ok || !data.reference) {
        setError(data.error ?? 'Your request was not sent. Please try again.');
        return false;
      }
      // Lets the support chat offer this request, so the customer need not retype the number.
      rememberOrder(data.reference, data.token ?? null);
      setSent({ reference: data.reference, email: details.email, artworkSaved: data.artworkSaved ?? true });
      return true;
    } catch {
      setError('We could not reach the server. Your answers are still here, so please try again.');
      return false;
    } finally {
      setBusy(false);
    }
  };

  return { busy, error, sent, send, reset: () => setSent(null) };
}
