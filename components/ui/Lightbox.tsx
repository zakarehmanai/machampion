'use client';

import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { CloseIcon } from '@/components/ui/Icons';
import { useDialog } from '@/lib/useDialog';
import { useSwipe } from '@/lib/useSwipe';

export interface LightboxPhoto {
  src: string;
  alt: string;
  /** A small copy for the strip underneath. Falls back to the photo itself. */
  tiny?: string;
}

interface Props {
  photos: LightboxPhoto[];
  index: number;
  onClose: () => void;
  onNavigate: (index: number) => void;
  /** Describes the set, e.g. "Photo from Sarah's review". */
  label: string;
}

const ARROW =
  'absolute top-1/2 grid h-12 w-12 -translate-y-1/2 place-items-center rounded-full border border-white/30 bg-black/60 text-2xl leading-none text-white transition-colors hover:bg-black/85';

/**
 * The full-screen photo viewer, for belt photos and for customers' own.
 *
 * Always white on black, in both themes: a dark surround is how you judge
 * plating and engraving. The belt viewer used to take its colours from the
 * theme, so its buttons were black on black for anyone using the light one.
 *
 * It is drawn straight into <body>. The belt gallery sticks while you scroll,
 * and a sticky box keeps everything inside it below the site header.
 */
export default function Lightbox({ photos, index, onClose, onNavigate, label }: Props) {
  const count = photos.length;
  const many = count > 1;
  const go = (step: number) => onNavigate((index + step + count) % count);

  const panel = useDialog(true, onClose);
  const { handlers } = useSwipe(go, many);

  // Keeps the chosen photo in view in the strip underneath.
  const strip = useRef<HTMLDivElement>(null);
  useEffect(() => {
    strip.current?.children[index]?.scrollIntoView({ block: 'nearest', inline: 'center' });
  }, [index]);

  const step = useRef(go);
  step.current = go;
  useEffect(() => {
    if (!many) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') step.current(1);
      if (e.key === 'ArrowLeft') step.current(-1);
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [many]);

  const current = photos[index];
  if (!current) return null;

  return createPortal(
    <div
      ref={panel}
      role="dialog"
      aria-modal="true"
      aria-label={label}
      className="fixed inset-0 z-[100] flex flex-col bg-black/95"
    >
      <div className="flex h-14 shrink-0 items-center justify-between gap-4 pl-4 pr-2">
        <p aria-live="polite" className="font-body text-sm tabular-nums text-white">
          {many ? `${index + 1} of ${count}` : label}
        </p>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close photos"
          className="grid h-11 w-11 place-items-center text-white hover:text-white/70"
        >
          <CloseIcon className="h-6 w-6" />
        </button>
      </div>

      <div
        {...handlers}
        // A click beside the photo closes the viewer. One on the photo does not.
        onClick={(e) => e.target === e.currentTarget && onClose()}
        className="relative min-h-0 flex-1"
      >
        {/*
          A plain img, not next/image: optimisation is off site-wide (see
          next.config.ts), and this only loads when somebody asks for it. The
          file is the full-size one, which is the whole point of opening it.
        */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          key={current.src}
          src={current.src}
          alt={current.alt}
          className="absolute inset-0 m-auto max-h-full max-w-full object-contain"
        />

        {many && (
          <>
            <button type="button" onClick={() => go(-1)} aria-label="Previous photo" className={`${ARROW} left-2 sm:left-4`}>
              ‹
            </button>
            <button type="button" onClick={() => go(1)} aria-label="Next photo" className={`${ARROW} right-2 sm:right-4`}>
              ›
            </button>
          </>
        )}
      </div>

      {many && (
        <div className="shrink-0 overflow-x-auto p-3 [scrollbar-width:none]">
          <div ref={strip} className="mx-auto flex w-max gap-2">
            {photos.map((photo, i) => (
              <button
                key={photo.src}
                type="button"
                onClick={() => onNavigate(i)}
                aria-label={`Show photo ${i + 1}`}
                aria-current={i === index}
                className={`h-14 w-14 shrink-0 overflow-hidden rounded-plate border-2 transition-opacity ${
                  i === index ? 'border-white' : 'border-transparent opacity-60 hover:opacity-100'
                }`}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={photo.tiny ?? photo.src} alt="" className="h-full w-full object-cover" />
              </button>
            ))}
          </div>
        </div>
      )}
    </div>,
    document.body
  );
}
