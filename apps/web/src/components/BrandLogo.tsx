import React from 'react';

interface BrandLogoProps {
  size?: 'xs' | 'sm' | 'md' | 'lg';
  className?: string;
}

const SIZE_MAP: Record<NonNullable<BrandLogoProps['size']>, string> = {
  xs: 'w-7 h-7',
  sm: 'w-9 h-9',
  md: 'w-11 h-11',
  lg: 'w-14 h-14',
};

/**
 * Custom Geometric DJB Arcade Executive Crest
 * Matches the browser tab favicon (/favicon.svg) for seamless brand continuity.
 */
export const BrandLogo: React.FC<BrandLogoProps> = ({ size = 'sm', className = '' }) => {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`${SIZE_MAP[size]} shrink-0 ${className}`}
      aria-label="DJB Arcade Emblem"
    >
      <defs>
        <linearGradient id="djbBg" x1="6" y1="4" x2="58" y2="60" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#131B33" />
          <stop offset="55%" stopColor="#070B16" />
          <stop offset="100%" stopColor="#04060C" />
        </linearGradient>
        <linearGradient id="djbRim" x1="8" y1="6" x2="56" y2="58" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FDE68A" />
          <stop offset="48%" stopColor="#D97706" />
          <stop offset="100%" stopColor="#818CF8" />
        </linearGradient>
        <linearGradient id="djbGold" x1="16" y1="16" x2="48" y2="48" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FEF08A" />
          <stop offset="55%" stopColor="#F59E0B" />
          <stop offset="100%" stopColor="#B45309" />
        </linearGradient>
        <linearGradient id="djbPrism" x1="20" y1="14" x2="50" y2="50" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#A78BFA" />
          <stop offset="100%" stopColor="#22D3EE" />
        </linearGradient>
      </defs>

      <rect x="3" y="3" width="58" height="58" rx="16" fill="url(#djbBg)" stroke="url(#djbRim)" strokeWidth="2.4" />
      <rect x="8.5" y="8.5" width="47" height="47" rx="11.5" stroke="#FFFFFF" strokeOpacity="0.08" strokeWidth="1" />
      <path d="M24 17.5L32 13L40 17.5" stroke="url(#djbGold)" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
      <path
        d="M18 22H28.5C35 22 39.5 26.2 39.5 32.5C39.5 38.8 35 43 28.5 43H18V22Z"
        stroke="url(#djbGold)"
        strokeWidth="4.2"
        strokeLinejoin="round"
      />
      <path
        d="M34 22H44.5C47.5 22 49.5 24 49.5 26.8C49.5 29.2 47.8 31 45.2 31.6C48.2 32.2 50 34.4 50 37.3C50 40.7 47.4 43 43.5 43H33.5"
        stroke="url(#djbPrism)"
        strokeWidth="3.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M27.5 29.5L31 32.5L27.5 35.5L24 32.5Z" fill="url(#djbGold)" />
      <rect x="21" y="49" width="22" height="2.4" rx="1.2" fill="url(#djbGold)" fillOpacity="0.85" />
    </svg>
  );
};
