'use client';

import { useId, useRef, useState } from 'react';
import { MAX_DESIGN_BYTES } from '@/lib/customOrder';
import { prepareImageForUpload } from '@/lib/prepareImage';

/** What the server accepts, whatever the file is called. */
const ACCEPTED = ['image/png', 'image/jpeg', 'image/webp', 'image/svg+xml', 'application/pdf'];

/** Large enough to trace fine lettering from, small enough to send. */
const MAX_EDGE = 3000;

const prettySize = (bytes: number) =>
  bytes < 1024 * 1024 ? `${Math.max(1, Math.round(bytes / 1024))} KB` : `${(bytes / 1024 / 1024).toFixed(1)} MB`;

interface Props {
  /** Name and size of the attached file, or null. */
  value: { name: string; size: number; previewUrl?: string } | null;
  onChange: (file: File | null, previewUrl?: string) => void;
}

/**
 * Attach one logo, sketch or photo.
 *
 * Phone photos are made smaller in the browser first, so a 12 MB picture goes
 * through instead of being refused.
 */
export default function ArtworkUpload({ value, onChange }: Props) {
  const inputId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const accept = async (original: File) => {
    setError('');
    setBusy(true);
    try {
      const file = await prepareImageForUpload(original, { maxEdge: MAX_EDGE });
      if (!ACCEPTED.includes(file.type)) {
        setError('We cannot open that kind of file. Please use a JPG, PNG or PDF.');
        return;
      }
      if (file.size > MAX_DESIGN_BYTES) {
        setError(
          `That file is ${prettySize(file.size)} and the limit here is 4 MB. Send your request without it, then send us the file on WhatsApp.`
        );
        return;
      }
      onChange(file, file.type === 'application/pdf' ? undefined : URL.createObjectURL(file));
    } finally {
      setBusy(false);
      // Lets the same file be picked again after it was removed.
      if (inputRef.current) inputRef.current.value = '';
    }
  };

  return (
    <div>
      <input
        ref={inputRef}
        id={inputId}
        type="file"
        accept="image/*,application/pdf,.svg"
        className="peer sr-only"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) void accept(file);
        }}
      />

      {value ? (
        <div className="flex items-center gap-4 rounded-plate border border-subtle/40 bg-surface p-3">
          {value.previewUrl ? (
            // eslint-disable-next-line @next/next/no-img-element -- a file in this tab, not an address
            <img src={value.previewUrl} alt="" className="h-16 w-16 shrink-0 rounded-plate bg-canvas object-contain" />
          ) : (
            <span className="grid h-16 w-16 shrink-0 place-items-center rounded-plate bg-canvas text-sm text-subtle">File</span>
          )}
          <span className="min-w-0 flex-1">
            <span className="block truncate text-sm font-semibold text-ink">{value.name}</span>
            <span className="block text-sm text-muted">{prettySize(value.size)}</span>
          </span>
          <button
            type="button"
            onClick={() => {
              if (value.previewUrl) URL.revokeObjectURL(value.previewUrl);
              setError('');
              onChange(null);
            }}
            className="min-h-11 shrink-0 px-2 text-sm font-semibold text-link hover:text-link-hover"
          >
            Remove
          </button>
        </div>
      ) : (
        <label
          htmlFor={inputId}
          onDragOver={(e) => {
            e.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragging(false);
            const file = e.dataTransfer.files?.[0];
            if (file) void accept(file);
          }}
          className={`flex cursor-pointer flex-col items-center rounded-plate border-2 border-dashed px-4 py-8 text-center transition-colors peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-focus ${
            dragging ? 'border-primary bg-primary/5' : 'border-subtle/40 bg-surface hover:border-primary'
          }`}
        >
          <span className="text-base font-semibold text-ink">
            {busy ? 'Getting your file ready…' : 'Choose a logo, sketch or photo'}
          </span>
          <span className="mt-1 text-sm text-muted">JPG, PNG, SVG or PDF. Large photos are made smaller for you.</span>
        </label>
      )}

      {error && <p role="alert" className="mt-3 text-sm leading-relaxed text-link">{error}</p>}
    </div>
  );
}
