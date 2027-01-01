'use client';

import { useCallback, useEffect, useState } from 'react';
import type { CardProduct } from './card';

/** Shared by every component on the page, so the file is fetched at most once. */
let request: Promise<CardProduct[]> | null = null;

function load(): Promise<CardProduct[]> {
  request ??= fetch('/catalogue.json')
    .then((res) => {
      if (!res.ok) throw new Error(`catalogue ${res.status}`);
      return res.json() as Promise<CardProduct[]>;
    })
    .catch((error) => {
      // Forget the failure so that a retry asks the server again.
      request = null;
      throw error;
    });
  return request;
}

/**
 * Card data for belts remembered in this browser (wishlist, recently viewed).
 *
 * Nothing is fetched while `needed` is false, which is the case for a first
 * time visitor.
 */
export function useCatalogue(needed: boolean) {
  const [cards, setCards] = useState<CardProduct[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!needed) return;
    let current = true;
    setFailed(false);
    load()
      .then((result) => current && setCards(result))
      .catch(() => current && setFailed(true));
    return () => {
      current = false;
    };
  }, [needed, attempt]);

  const retry = useCallback(() => setAttempt((n) => n + 1), []);
  return { cards, failed, retry };
}
