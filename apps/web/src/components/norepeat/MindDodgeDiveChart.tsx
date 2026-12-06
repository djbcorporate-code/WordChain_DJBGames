import React, { useEffect, useState } from 'react';
import {
  getDepthGainForRarity,
  getMindBearingForDepth,
  MIND_TIER_BEARINGS,
} from './mindDodgeDepth.js';
import { NoRepeatReviewEntry } from './NoRepeatAnswerSheet.js';
import { soundManager } from '../../utils/sound.js';

/**
 * Rapid cipher-decrypt text animation when revealing the System's Secret Word.
 */
const SCRAMBLE_CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#$%&*';

export const DecryptWordText: React.FC<{
  word: string;
  className?: string;
  playSound?: boolean;
}> = ({ word, className = '', playSound = false }) => {
  const [displayed, setDisplayed] = useState(word);

  useEffect(() => {
    if (!word) {
      setDisplayed('');
      return;
    }

    const totalFrames = 10;
    let frame = 0;

    const timer = setInterval(() => {
      frame += 1;
      const revealCount = Math.floor((frame / totalFrames) * word.length);
      if (frame >= totalFrames) {
        setDisplayed(word);
        clearInterval(timer);
        return;
      }

      if (playSound && frame % 3 === 0) {
        soundManager.playMindDodgeDecryptTick();
      }

      const next = word
        .split('')
        .map((ch, idx) => {
          if (ch === ' ' || ch === '-') return ch;
          if (idx < revealCount) return ch;
          return SCRAMBLE_CHARS[Math.floor(Math.random() * SCRAMBLE_CHARS.length)];
        })
        .join('');
      setDisplayed(next);
    }, 30);

    return () => clearInterval(timer);
  }, [word, playSound]);

  return <span className={className}>{displayed}</span>;
};

/**
 * Tactile circular SVG countdown ring (Krillion-inspired smooth draining gauge).
 */
export const CircularTimerRing: React.FC<{
  timeLeftSec: number;
  durationSec: number;
  isUrgent?: boolean;
  isPrep?: boolean;
  size?: number;
}> = ({ timeLeftSec, durationSec, isUrgent = false, isPrep = false, size = 76 }) => {
  const strokeWidth = 5;
  const radius = (size - strokeWidth * 2) / 2;
  const circumference = 2 * Math.PI * radius;
  const progress =
    durationSec > 0 ? Math.max(0, Math.min(1, timeLeftSec / durationSec)) : 0;
  const dashOffset = circumference * (1 - progress);

  const strokeColor = isPrep
    ? '#22d3ee'
    : isUrgent
    ? '#f43f5e'
    : progress > 0.5
    ? '#a3e635'
    : '#fb923c';

  const displayText = isPrep
    ? String(Math.max(1, Math.ceil(timeLeftSec)))
    : timeLeftSec.toFixed(1);

  return (
    <div
      className={`relative shrink-0 flex items-center justify-center ${
        isUrgent || isPrep ? 'animate-pulse' : ''
      }`}
      style={{ width: size, height: size }}
    >
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="rgba(5, 7, 14, 0.85)"
          stroke="rgba(255, 255, 255, 0.1)"
          strokeWidth={strokeWidth}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={strokeColor}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={dashOffset}
          style={{
            transition: 'stroke-dashoffset 55ms linear, stroke 200ms ease',
            filter: `drop-shadow(0 0 8px ${strokeColor}88)`,
          }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center font-mono">
        <span
          className={`font-black tabular-nums leading-none ${
            isPrep
              ? 'text-2xl text-cyan-200'
              : isUrgent
              ? 'text-base sm:text-lg text-rose-300'
              : 'text-base sm:text-lg text-white'
          }`}
        >
          {displayText}
        </span>
        <span
          className={`text-[8px] uppercase tracking-widest mt-0.5 ${
            isPrep ? 'text-cyan-300 font-bold' : 'text-slate-400'
          }`}
        >
          {isPrep ? 'READ' : 'SEC'}
        </span>
      </div>
    </div>
  );
};

/**
 * Post-Run Descent Log Sparkline & Mind Bearing Rank Scale (Krillion-inspired summary chart).
 */
export const MindDodgeDiveChart: React.FC<{
  entries: NoRepeatReviewEntry[];
  totalDepth: number;
}> = ({ entries, totalDepth }) => {
  if (entries.length === 0) return null;

  const bearing = getMindBearingForDepth(totalDepth);

  // Build cumulative depth points starting from (0, 0)
  const points: { xLabel: string; depth: number; status: NoRepeatReviewEntry['status'] | 'START' }[] = [
    { xLabel: '0', depth: 0, status: 'START' },
  ];
  let running = 0;
  for (const e of entries) {
    if (e.status === 'SAFE') {
      running += getDepthGainForRarity(e.playerRarity);
    }
    points.push({ xLabel: `L${e.level}`, depth: running, status: e.status });
  }

  const maxDepth = Math.max(300, running + 80);
  const w = 520;
  const h = 132;
  const padX = 22;
  const padTop = 14;
  const padBottom = 22;
  const innerW = w - padX * 2;
  const innerH = h - padTop - padBottom;

  const coords = points.map((pt, idx) => {
    const x =
      points.length > 1 ? padX + (idx / (points.length - 1)) * innerW : padX + innerW / 2;
    const y = padTop + (pt.depth / maxDepth) * innerH;
    return { ...pt, x, y };
  });

  const polylineStr = coords.map((c) => `${c.x.toFixed(1)},${c.y.toFixed(1)}`).join(' ');
  const areaStr = `${padX},${padTop} ${polylineStr} ${coords[coords.length - 1].x.toFixed(
    1
  )},${padTop}`;

  return (
    <div className="rounded-3xl obsidian-panel p-4 sm:p-6 space-y-4 w-full min-w-0">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <span className="text-[10px] font-mono font-bold uppercase tracking-[0.18em] text-orange-400 block">
            Neural Descent Log
          </span>
          <h3 className="text-base sm:text-lg font-display font-bold text-white">
            Peak Depth: −{totalDepth.toLocaleString()}m
          </h3>
        </div>
        <span
          className={`px-3 py-1 rounded-full text-[11px] font-mono font-black border ${bearing.colorClass}`}
        >
          {bearing.label}
        </span>
      </div>

      {/* Depth Trajectory SVG */}
      <div className="rounded-2xl obsidian-inset p-3 overflow-hidden">
        <svg viewBox={`0 0 ${w} ${h}`} className="w-full h-32 sm:h-36 block" role="img" aria-label="Depth trajectory chart">
          <defs>
            <linearGradient id="diveFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#fb923c" stopOpacity="0.06" />
              <stop offset="100%" stopColor="#a3e635" stopOpacity="0.32" />
            </linearGradient>
            <linearGradient id="diveStroke" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#fb923c" />
              <stop offset="55%" stopColor="#f43f5e" />
              <stop offset="100%" stopColor="#a3e635" />
            </linearGradient>
          </defs>

          {/* Horizontal reference depth lines */}
          {[0, 0.5, 1].map((frac) => {
            const y = padTop + frac * innerH;
            return (
              <line
                key={frac}
                x1={padX}
                y1={y}
                x2={w - padX}
                y2={y}
                stroke="rgba(255,255,255,0.08)"
                strokeDasharray="4 4"
              />
            );
          })}

          <polygon points={areaStr} fill="url(#diveFill)" />
          <polyline
            points={polylineStr}
            fill="none"
            stroke="url(#diveStroke)"
            strokeWidth="2.8"
            strokeLinejoin="round"
            strokeLinecap="round"
          />

          {coords.map((c, idx) => {
            const fill =
              c.status === 'START'
                ? '#94a3b8'
                : c.status === 'SAFE'
                ? '#a3e635'
                : c.status === 'REPEATED'
                ? '#f43f5e'
                : '#f59e0b';
            return (
              <g key={idx}>
                <circle cx={c.x} cy={c.y} r={idx === coords.length - 1 ? 5 : 3.5} fill={fill} stroke="#05070e" strokeWidth="1.5" />
                {(coords.length <= 12 || idx % 2 === 0 || idx === coords.length - 1) && (
                  <text
                    x={c.x}
                    y={h - 5}
                    textAnchor="middle"
                    fill="rgba(148,163,184,0.75)"
                    fontSize="9"
                    fontFamily="monospace"
                  >
                    {c.xLabel}
                  </text>
                )}
              </g>
            );
          })}
        </svg>
      </div>

      {/* Mind Bearing Tier Scale */}
      <div className="space-y-2">
        <div className="flex items-center justify-between text-[10px] font-mono text-slate-400">
          <span className="uppercase tracking-widest font-bold">The Bearing · Depth Ranks</span>
          <span className="italic">{bearing.flavor}</span>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-1.5">
          {MIND_TIER_BEARINGS.map((t) => {
            const isCurrent = t.id === bearing.id;
            return (
              <div
                key={t.id}
                className={`rounded-xl px-2.5 py-2 border text-center transition-all ${
                  isCurrent
                    ? `${t.colorClass} ring-1 ring-current font-black`
                    : 'border-white/[0.06] bg-black/30 text-slate-500'
                }`}
              >
                <span className="text-[10px] font-mono font-bold block truncate">{t.label}</span>
                <span className="text-[9px] font-mono opacity-75 block">{t.rangeLabel}</span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
