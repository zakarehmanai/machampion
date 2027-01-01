'use client';

import { useId } from 'react';
import { BUILDS, FINISHES, LEATHERS, SILHOUETTES, nameOf, type BuildState } from '@/lib/builder';
import {
  CENTRE_SCALE,
  LEATHER_EDGE,
  LEATHER_HEX,
  PLATE_GRADIENTS,
  SILHOUETTE_PATHS,
  sidePlates,
  stitchColour,
} from './beltPaths';

/**
 * Live belt preview.
 *
 * Drawn parametrically rather than composited from fixed images, so leather
 * colour, stitching, plate finish, plate count and silhouette all change
 * visibly and instantly, and adding a seventh silhouette later is one path
 * string, not a new asset set.
 */

/** Shape of the preview wherever space is tight: every plate, without the strap ends. */
export const PREVIEW_BOX = 'aspect-[860/280]';

const STRAP =
  'M0,168 C220,146 420,138 700,138 C980,138 1180,146 1400,168 L1400,252 C1180,274 980,282 700,282 C420,282 220,274 0,252 Z';

/** Metal colour of the plate and, on a two-tone belt, of its centre. */
function metals(build: BuildState) {
  if (build.finish === 'silver') return { outer: PLATE_GRADIENTS.silver, inner: null };
  const gold = build.build.endsWith('cnc') ? PLATE_GRADIENTS.cnc : PLATE_GRADIENTS.gold;
  return { outer: gold, inner: build.finish === 'two-tone' ? PLATE_GRADIENTS.silver : null };
}

/**
 * Fills its box and keeps the centre plate in the middle. In a narrow box the
 * ends of the strap run off the sides, which keeps the plates big enough to
 * see; drawn whole on a phone, the centre plate was the size of a coin. All
 * the plates fit as long as the box is at least 860 wide by 280 high in
 * proportion (see `PREVIEW_BOX`).
 */
export default function BeltPreview({ build, className = '' }: { build: BuildState; className?: string }) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '');
  const outerId = `plate-${uid}`;
  const innerId = `field-${uid}`;
  const clipId = `art-${uid}`;

  const leather = LEATHER_HEX[build.leather];
  const edge = LEATHER_EDGE[build.leather];
  const thread = stitchColour(build.stitch, build.leather);
  const { outer, inner } = metals(build);
  const path = SILHOUETTE_PATHS[build.silhouette];
  const sides = sidePlates(build.plateCount, build.silhouette);
  const engraving = build.engraving.trim();

  const plate = (strokeWidth: number) => (
    <>
      <path d={path} fill={`url(#${outerId})`} stroke={edge} strokeWidth={strokeWidth} />
      <path
        d={path}
        fill={inner ? `url(#${innerId})` : 'none'}
        stroke="#ffffff"
        strokeWidth="2.5"
        strokeOpacity="0.35"
        transform="scale(0.78)"
      />
    </>
  );

  return (
    <svg
      viewBox="0 70 1400 280"
      preserveAspectRatio="xMidYMid slice"
      className={`block w-full ${className}`}
      role="img"
      aria-label={`Preview: ${nameOf(SILHOUETTES, build.silhouette)} belt, ${nameOf(BUILDS, build.build)}, ${nameOf(
        FINISHES,
        build.finish
      )} finish, ${build.plateCount} ${build.plateCount === 1 ? 'plate' : 'plates'}, ${nameOf(
        LEATHERS,
        build.leather
      )} leather${engraving ? `, nameplate reading ${engraving}` : ''}`}
    >
      <defs>
        {([[outerId, outer], [innerId, inner]] as const).map(
          ([id, stops]) =>
            stops && (
              <linearGradient key={id} id={id} x1="0" y1="0" x2="1" y2="1">
                {stops.map((s) => (
                  <stop key={s.offset} offset={s.offset} stopColor={s.color} />
                ))}
              </linearGradient>
            )
        )}

        {/* Artwork is clipped to the centre plate so it never bleeds off it. */}
        <clipPath id={clipId}>
          <path d={path} transform="translate(700 210) scale(0.72)" />
        </clipPath>
      </defs>

      {/* Strap, its edge and the line of stitching */}
      <path d={STRAP} fill={leather} stroke={edge} strokeWidth="6" />
      <path
        d={STRAP}
        fill="none"
        stroke={thread}
        strokeWidth="2.5"
        strokeDasharray="10 9"
        transform="translate(700 210) scale(0.985 0.88) translate(-700 -210)"
        opacity="0.9"
      />

      {/* Snaps */}
      {[60, 110, 1290, 1340].map((x) => (
        <circle key={x} cx={x} cy="210" r="8" fill={edge} stroke={thread} strokeWidth="1.5" />
      ))}

      {/* Side plates echo the centre plate, smaller */}
      {sides.offsets.map((dx) => (
        <g key={dx} transform={`translate(${700 + dx} 210) scale(${sides.scale})`}>
          {plate(5)}
        </g>
      ))}

      <g transform={`translate(700 210) scale(${CENTRE_SCALE})`}>{plate(3.5)}</g>

      {build.artwork?.previewUrl && (
        <image
          href={build.artwork.previewUrl}
          x="610"
          y="120"
          width="180"
          height="180"
          preserveAspectRatio="xMidYMid meet"
          clipPath={`url(#${clipId})`}
        />
      )}

      {engraving && (
        <g transform="translate(700 276)">
          <rect
            x={-Math.min(150, 12 + engraving.length * 8.5)}
            y="-16"
            width={Math.min(300, 24 + engraving.length * 17)}
            height="32"
            rx="4"
            fill={edge}
            opacity="0.94"
          />
          <text
            x="0"
            y="7"
            textAnchor="middle"
            fill={outer[2]?.color ?? '#f4dc94'}
            fontSize="19"
            fontFamily="var(--font-display)"
            letterSpacing="1.5"
          >
            {engraving.toUpperCase()}
          </text>
        </g>
      )}
    </svg>
  );
}
