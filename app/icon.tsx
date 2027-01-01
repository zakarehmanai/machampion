import { ImageResponse } from 'next/og';

/* Google asks for a favicon of at least 48px in multiples of 48, and browsers scale it down. */
export const size = { width: 96, height: 96 };
export const contentType = 'image/png';

/**
 * Favicon: the plate mark reduced to what survives at 16px.
 *
 * The full mark's beaded rule and scalloped shoulders turn to mud that small,
 * so this is a plain field plus the monogram — the same logic a real die-stamp
 * follows.
 */
export default function Icon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: '#5e141c',
          borderRadius: 18,
          color: '#f2d98b',
          fontSize: 52,
          fontWeight: 800,
          fontFamily: 'sans-serif',
          letterSpacing: -1.5,
        }}
      >
        MA
      </div>
    ),
    size
  );
}
