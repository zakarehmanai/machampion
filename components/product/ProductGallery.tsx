'use client';

import { useRef, useState } from 'react';
import Image from 'next/image';
import type { ProductImage } from '@/lib/types';
import Lightbox from '@/components/ui/Lightbox';
import { useSwipe } from '@/lib/useSwipe';

interface Props {
  images: ProductImage[];
  productName: string;
}

const ARROW =
  'absolute top-1/2 z-10 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full bg-canvas/85 text-2xl leading-none text-ink shadow-sm transition-colors hover:text-link';

/**
 * Product gallery with hover magnification and a full-screen view.
 *
 * Buyers judge a belt on its engraving, and they cannot do that at 600px, so
 * the main photo is the full-size file. The 640px copy is shown first and the
 * full one replaces it once it is complete: on a slow phone connection that is
 * 4 to 5 seconds of looking at a belt instead of an empty frame.
 *
 * The strip underneath uses the 176px copies. It used to load every full-size
 * photo to fill 88px squares, which made one product page weigh 12 to 15 MB.
 */
export default function ProductGallery({ images, productName }: Props) {
  const [active, setActive] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [zooming, setZooming] = useState(false);
  const [origin, setOrigin] = useState({ x: 50, y: 50 });
  /** Address of the full-size photo that has finished loading. */
  const [loaded, setLoaded] = useState<string | null>(null);
  const frameRef = useRef<HTMLDivElement>(null);

  const many = images.length > 1;
  const go = (step: number) => setActive((i) => (i + step + images.length) % images.length);
  const { swiped, handlers } = useSwipe(go, many);

  const current = images[active];
  if (!current) return null;

  // A tall photo in a wide frame would lose the top and bottom of the belt.
  const tall = Boolean(current.width && current.height && current.height > current.width);
  // The small copy is cropped 4:3 like the frame, so it only matches a photo that fills the frame.
  const preview = tall ? undefined : current.thumb;
  const waiting = Boolean(preview) && loaded !== current.src;

  const onMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = frameRef.current?.getBoundingClientRect();
    if (!rect) return;
    setOrigin({
      x: ((e.clientX - rect.left) / rect.width) * 100,
      y: ((e.clientY - rect.top) / rect.height) * 100,
    });
  };

  return (
    <div className="flex flex-col gap-3">
      {/* Main frame */}
      <div
        ref={frameRef}
        onPointerEnter={(e) => e.pointerType === 'mouse' && setZooming(true)}
        onPointerLeave={() => setZooming(false)}
        onMouseMove={onMove}
        {...handlers}
        className="border-plate relative aspect-[4/3] overflow-hidden rounded-plate bg-surface"
      >
        <div
          key={current.src}
          className="absolute inset-0 transition-transform duration-200 ease-out motion-reduce:transition-none"
          style={{
            transform: zooming ? 'scale(2.2)' : 'scale(1)',
            transformOrigin: `${origin.x}% ${origin.y}%`,
          }}
        >
          {preview && (
            <Image
              src={preview}
              alt=""
              aria-hidden="true"
              fill
              priority={active === 0}
              fetchPriority="high"
              sizes="(max-width: 1024px) 100vw, 55vw"
              className="object-cover"
            />
          )}
          <Image
            src={current.src}
            alt={current.alt}
            fill
            priority={active === 0 && !preview}
            loading={preview ? 'eager' : undefined}
            fetchPriority={preview ? 'low' : 'high'}
            sizes="(max-width: 1024px) 100vw, 55vw"
            placeholder={!preview && current.blurDataURL ? 'blur' : 'empty'}
            blurDataURL={preview ? undefined : current.blurDataURL}
            onLoad={() => setLoaded(current.src)}
            className={`${tall ? 'object-contain' : 'object-cover'} ${waiting ? 'opacity-0' : ''}`}
          />
        </div>

        {/* Click target sits above the image so zoom state is not disturbed. */}
        <button
          type="button"
          onClick={() => {
            // The tap that ends a swipe must not also open the viewer.
            if (swiped.current) swiped.current = false;
            else setLightboxOpen(true);
          }}
          className="absolute inset-0 h-full w-full cursor-zoom-in"
          aria-label={`Open full-screen view of ${productName}`}
        />

        {many && (
          <>
            <button type="button" onClick={() => go(-1)} aria-label="Previous photo" className={`${ARROW} left-3`}>
              ‹
            </button>
            <button type="button" onClick={() => go(1)} aria-label="Next photo" className={`${ARROW} right-3`}>
              ›
            </button>
            <span className="pointer-events-none absolute bottom-3 left-3 rounded-plate bg-canvas/85 px-2.5 py-1 text-xs tabular-nums text-ink">
              {active + 1} / {images.length}
            </span>
          </>
        )}

        <span className="pointer-events-none absolute bottom-3 right-3 rounded-plate bg-canvas/85 px-2.5 py-1 text-xs text-ink">
          <span className="[@media(hover:hover)]:hidden">Tap to enlarge</span>
          <span className="hidden [@media(hover:hover)]:inline">Click to enlarge</span>
        </span>
      </div>

      {/* Thumbnails */}
      {many && (
        <ul className="rail flex gap-2.5 p-0.5 sm:grid sm:grid-cols-6 lg:grid-cols-7">
          {images.map((img, i) => (
            <li key={img.src} className="w-18 shrink-0 sm:w-auto">
              <button
                type="button"
                onClick={() => setActive(i)}
                aria-label={`View photo ${i + 1} of ${images.length}`}
                aria-current={i === active}
                className={`relative block aspect-square w-full overflow-hidden rounded-plate border-2 transition-colors ${
                  i === active ? 'border-primary' : 'border-transparent hover:border-subtle/50'
                }`}
              >
                <Image
                  src={img.tiny ?? img.src}
                  alt=""
                  aria-hidden="true"
                  fill
                  sizes="88px"
                  className="object-cover"
                />
              </button>
            </li>
          ))}
        </ul>
      )}

      {lightboxOpen && (
        <Lightbox
          photos={images}
          index={active}
          onClose={() => setLightboxOpen(false)}
          onNavigate={setActive}
          label={`Photos of ${productName}`}
        />
      )}
    </div>
  );
}
