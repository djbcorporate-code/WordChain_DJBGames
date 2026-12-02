import { LyricsWaveformThemeId } from '@wordchain/shared';
import React from 'react';

interface LyricsWaveformProps {
  theme?: LyricsWaveformThemeId;
  barCount?: number;
  heightPx?: number;
  animated?: boolean;
  className?: string;
}

const THEME_PALETTES: Record<LyricsWaveformThemeId, [string, string, string]> = {
  NEON_PULSE: ['#EC4899', '#8B5CF6', '#06B6D4'],
  GOLD_VINYL: ['#F59E0B', '#FDE047', '#FB923C'],
  OPM_SUNSET: ['#EF4444', '#F97316', '#A855F7'],
  CYBER_MINT: ['#10B981', '#14B8A6', '#38BDF8'],
  QUEEN_ROYAL: ['#D946EF', '#7C3AED', '#FACC15'],
};

const BAR_HEIGHT_PATTERN = [
  16, 68, 92, 62, 26, 36, 46, 34, 18, 22, 42, 62, 54, 24, 72, 98, 80, 32, 66, 86, 78, 42, 34, 44,
  30, 20, 18, 48, 70, 64, 26, 66, 94,
];

export const LyricsWaveform: React.FC<LyricsWaveformProps> = ({
  theme = 'NEON_PULSE',
  barCount = 31,
  heightPx = 110,
  animated = true,
  className = '',
}) => {
  const palette = THEME_PALETTES[theme] || THEME_PALETTES.NEON_PULSE;

  return (
    <div
      className={`flex items-center justify-center gap-[5px] sm:gap-[7px] select-none ${className}`}
      style={{ height: `${heightPx}px` }}
      aria-hidden="true"
    >
      {Array.from({ length: barCount }, (_, idx) => {
        const pct = BAR_HEIGHT_PATTERN[idx % BAR_HEIGHT_PATTERN.length];
        const color = palette[idx % palette.length];
        const delayMs = (idx % 9) * 110;
        return (
          <span
            key={idx}
            className={`rounded-full transition-all duration-300 ${animated ? 'animate-pulse' : ''}`}
            style={{
              width: barCount > 15 ? '6px' : '4px',
              height: `${Math.max(12, Math.round((pct / 100) * heightPx))}px`,
              backgroundColor: color,
              animationDelay: `${delayMs}ms`,
              animationDuration: `${1100 + (idx % 5) * 260}ms`,
              boxShadow: `0 0 12px ${color}45`,
            }}
          />
        );
      })}
    </div>
  );
};
