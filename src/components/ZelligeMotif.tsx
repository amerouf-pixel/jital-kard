import React from 'react';

interface ZelligeCornerProps {
  className?: string;
}

/**
 * Discreet Moroccan 8-pointed Zellige star (Rub el Hizb) watermark.
 * Rendered at 5% opacity in the corners of the VCard preview area.
 */
export const ZelligeStarWatermark: React.FC<ZelligeCornerProps> = ({ className = '' }) => (
  <svg
    viewBox="0 0 200 200"
    fill="none"
    aria-hidden="true"
    className={`pointer-events-none select-none opacity-[0.05] ${className}`}
  >
    <g transform="translate(100 100)" stroke="currentColor" strokeWidth="1.5">
      <rect x="-66" y="-66" width="132" height="132" />
      <rect x="-66" y="-66" width="132" height="132" transform="rotate(45)" />
      <rect x="-46" y="-46" width="92" height="92" transform="rotate(22.5)" strokeOpacity="0.7" />
      <rect x="-46" y="-46" width="92" height="92" transform="rotate(67.5)" strokeOpacity="0.7" />
      <circle r="30" />
      <circle r="10" />
    </g>
  </svg>
);

/**
 * Ultra-fine geometric Moroccan Zellige frieze border SVG (9% opacity)
 * positioned along the top edge of the live VCard preview.
 */
export const ZelligeBorderFrieze: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg
    aria-hidden="true"
    className={`pointer-events-none select-none opacity-[0.09] ${className}`}
    width="100%"
    height="18"
    preserveAspectRatio="none"
  >
    <defs>
      <pattern id="jk-zellige-frieze" width="28" height="18" patternUnits="userSpaceOnUse">
        <path
          d="M0 9 L7 2 L14 9 L21 2 L28 9 L21 16 L14 9 L7 16 Z"
          fill="none"
          stroke="currentColor"
          strokeWidth="0.9"
        />
        <rect
          x="11.5"
          y="6.5"
          width="5"
          height="5"
          transform="rotate(45 14 9)"
          fill="none"
          stroke="currentColor"
          strokeWidth="0.8"
        />
        <line x1="0" y1="17.25" x2="28" y2="17.25" stroke="currentColor" strokeWidth="0.6" />
      </pattern>
    </defs>
    <rect width="100%" height="18" fill="url(#jk-zellige-frieze)" />
  </svg>
);

/**
 * Original minimalist JITAL-KARD brand logo SVG:
 * Combines a Moroccan 8-pointed Zellige geometric star with a contactless NFC wave
 * in Majorelle Blue (#2563EB) and Atlas Gold (#D4AF37).
 */
export const JitalKardEmblem: React.FC<{ className?: string }> = ({ className = 'w-8 h-8' }) => (
  <svg viewBox="0 0 40 40" fill="none" aria-hidden="true" className={className}>
    {/* Moroccan 8-pointed Zellige star */}
    <g transform="translate(17 22)">
      <rect
        x="-8.5"
        y="-8.5"
        width="17"
        height="17"
        rx="1.8"
        stroke="#2563EB"
        strokeWidth="1.8"
        fill="#2563EB"
        fillOpacity="0.12"
      />
      <rect
        x="-8.5"
        y="-8.5"
        width="17"
        height="17"
        rx="1.8"
        transform="rotate(45)"
        stroke="#D4AF37"
        strokeWidth="1.7"
      />
      <circle r="3.1" fill="#D4AF37" />
    </g>
    {/* Contactless NFC wave arcs */}
    <path
      d="M26.5 9.8c2.2 1.4 3.7 3.7 4 6.4"
      stroke="#D4AF37"
      strokeWidth="1.75"
      strokeLinecap="round"
    />
    <path
      d="M29.2 6.2c3.7 2.2 6.2 6 6.6 10.5"
      stroke="#2563EB"
      strokeWidth="1.75"
      strokeLinecap="round"
    />
  </svg>
);
