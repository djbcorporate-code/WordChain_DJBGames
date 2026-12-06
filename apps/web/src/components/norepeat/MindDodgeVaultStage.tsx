import { NoRepeatRarity } from '@wordchain/shared';
import { ArrowDown, Crosshair, ShieldCheck, ShieldOff, Zap } from 'lucide-react';
import React from 'react';
import { GhostProbeMascot, ProbeMood } from './GhostProbeMascot.js';
import { getMindLayerForDepth, MIND_LAYERS } from './mindDodgeDepth.js';

export interface RivalDepthMarker {
  userId: string;
  username: string;
  depthMeters: number;
  isAlive: boolean;
  isMe: boolean;
}

interface MindDodgeVaultStageProps {
  mood: ProbeMood;
  depthMeters: number;
  level: number;
  lastDepthDelta?: number;
  lastPointsDelta?: number;
  lastRarity?: NoRepeatRarity | null;
  systemWord?: string | null;
  nextTimerSec?: number | null;
  prepSecondsLeft?: number | null;
  typingActive?: boolean;
  rivalMarkers?: RivalDepthMarker[];
  compact?: boolean;
}

const MOTES = [
  { left: '8%', dur: '3.6s', delay: '-0.4s', h: 10 },
  { left: '16%', dur: '4.9s', delay: '-2.1s', h: 6 },
  { left: '24%', dur: '3.2s', delay: '-1.3s', h: 12 },
  { left: '33%', dur: '5.4s', delay: '-3.0s', h: 7 },
  { left: '42%', dur: '3.9s', delay: '-0.8s', h: 9 },
  { left: '51%', dur: '4.3s', delay: '-2.6s', h: 14 },
  { left: '59%', dur: '3.4s', delay: '-1.7s', h: 8 },
  { left: '68%', dur: '5.1s', delay: '-0.2s', h: 11 },
  { left: '76%', dur: '3.7s', delay: '-2.9s', h: 6 },
  { left: '84%', dur: '4.6s', delay: '-1.1s', h: 13 },
];

export const MindDodgeVaultStage: React.FC<MindDodgeVaultStageProps> = ({
  mood,
  depthMeters,
  level,
  lastDepthDelta = 0,
  lastPointsDelta = 0,
  lastRarity = null,
  systemWord = null,
  nextTimerSec = null,
  prepSecondsLeft = null,
  typingActive = false,
  rivalMarkers,
  compact = false,
}) => {
  const layer = getMindLayerForDepth(depthMeters);
  const isWarping = mood === 'DESCENDING';
  const showLaser = mood === 'SAFE' || mood === 'REPEATED';
  const isHit = mood === 'REPEATED' || mood === 'TIMEOUT';

  // Auto-scale vertical ruler smoothly as players dive deeper (Krillion feel)
  const maxRivalDepth = rivalMarkers?.reduce((m, r) => Math.max(m, r.depthMeters), 0) ?? 0;
  const peakDepth = Math.max(depthMeters, maxRivalDepth);
  const rulerMax = Math.max(1200, Math.ceil((peakDepth + 350) / 400) * 400);
  const tickCount = 5;
  const ticks = Array.from({ length: tickCount }, (_, i) => Math.round((rulerMax / (tickCount - 1)) * i));
  const youPercent = Math.max(4, Math.min(94, (depthMeters / rulerMax) * 100));

  const probeAnimClass =
    mood === 'DESCENDING'
      ? 'animate-probe-dive'
      : mood === 'SAFE'
      ? 'animate-probe-dodge'
      : mood === 'REPEATED' || mood === 'TIMEOUT'
      ? 'animate-probe-impact'
      : mood === 'DEFLECT'
      ? 'animate-probe-deflect'
      : mood === 'URGENT'
      ? 'animate-probe-urgent'
      : 'animate-probe-hover';

  return (
    <div
      className={`relative w-full overflow-hidden rounded-3xl border transition-colors duration-500 bg-gradient-to-b ${
        layer.bgGradient
      } ${
        isHit
          ? 'border-rose-500/60 animate-stage-shake'
          : mood === 'SAFE'
          ? 'border-lime-400/50'
          : mood === 'URGENT'
          ? 'border-rose-500/45'
          : 'border-white/[0.1]'
      } ${compact ? 'h-32 sm:h-40' : 'h-36 sm:h-44'}`}
    >
      {/* Parallax Vertical Shaft Grid */}
      <div
        className={`pointer-events-none absolute inset-0 ${
          isWarping ? 'animate-shaft-warp opacity-85' : 'animate-shaft-drift opacity-55'
        }`}
        style={{
          backgroundImage: `linear-gradient(to right, ${layer.gridColor} 1px, transparent 1px), linear-gradient(to bottom, ${layer.gridColor} 1px, transparent 1px)`,
          backgroundSize: '48px 36px',
        }}
      />

      {/* Side Perspective Shaft Rails */}
      <div className="pointer-events-none absolute inset-y-0 left-3 sm:left-5 w-px bg-gradient-to-b from-transparent via-white/15 to-transparent" />
      <div className="pointer-events-none absolute inset-y-0 right-3 sm:right-24 w-px bg-gradient-to-b from-transparent via-white/15 to-transparent" />

      {/* Depth Ambient Glow */}
      <div
        className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-72 h-40 rounded-full blur-[65px] transition-all duration-700"
        style={{
          backgroundColor:
            mood === 'SAFE'
              ? 'rgba(163, 230, 53, 0.25)'
              : isHit || mood === 'URGENT'
              ? 'rgba(244, 63, 94, 0.3)'
              : layer.glowColor,
        }}
      />

      {/* Rising Signal Motes / Warp Speed Streaks */}
      <div className="pointer-events-none absolute inset-0 sm:right-24 overflow-hidden">
        {MOTES.map((m, idx) => (
          <span
            key={idx}
            className={`absolute top-full rounded-full ${
              isWarping ? 'w-[2px] animate-streak-warp' : 'w-[2px] animate-mote-rise'
            }`}
            style={
              {
                left: m.left,
                height: isWarping ? `${m.h * 3}px` : `${m.h}px`,
                backgroundColor:
                  mood === 'SAFE'
                    ? '#a3e635'
                    : isHit
                    ? '#fb7185'
                    : isWarping
                    ? '#fef08a'
                    : layer.accentHex,
                opacity: isWarping ? 0.75 : 0.4,
                '--mote-dur': m.dur,
                '--mote-delay': m.delay,
              } as React.CSSProperties
            }
          />
        ))}
      </div>

      {/* Left Telemetry HUD: Active Mind Layer & Depth */}
      <div className="absolute top-3 left-3 sm:left-5 z-20 flex flex-col items-start gap-1.5 max-w-[46%]">
        <span
          className={`px-2 py-0.5 rounded-full text-[9px] font-mono font-black uppercase tracking-[0.14em] border truncate max-w-full ${layer.badgeClass}`}
        >
          {layer.label}
        </span>
        <div className="flex items-baseline gap-1 font-mono">
          <span className="text-lg sm:text-2xl font-black text-white tabular-nums leading-none">
            −{depthMeters.toLocaleString()}m
          </span>
          <span className="text-[9px] uppercase tracking-widest text-slate-400 hidden sm:inline">
            DEPTH
          </span>
        </div>
      </div>

      {/* Mobile Compact Depth Milestone Bar (replaces wide right ruler on <sm) */}
      <div className="sm:hidden absolute bottom-2.5 left-3 right-3 z-20 flex items-center gap-2">
        <span className="text-[9px] font-mono text-slate-500">0m</span>
        <div className="flex-1 h-1.5 rounded-full bg-white/10 overflow-hidden relative">
          <div
            className="h-full rounded-full transition-all duration-700 ease-out"
            style={{
              width: `${Math.max(4, (depthMeters / rulerMax) * 100)}%`,
              background: 'linear-gradient(90deg, #fb923c, #f43f5e, #a3e635)',
            }}
          />
        </div>
        <span className="text-[9px] font-mono text-slate-400">−{rulerMax}m</span>
      </div>

      {/* CENTER STAGE: Oracle Scanner Laser + Animated Ghost Probe (bounded strictly inside playable shaft before right ruler) */}
      <div className="absolute inset-y-0 left-0 right-0 sm:right-24 z-10 flex items-center justify-center">
        {/* Urgent Targeting Crosshair */}
        {mood === 'URGENT' && (
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
            <div className="w-24 h-24 rounded-full border-2 border-dashed border-rose-500/75 animate-ping opacity-35" />
            <Crosshair className="w-24 h-24 text-rose-500/45 absolute animate-pulse" strokeWidth={1.2} />
          </div>
        )}

        {/* System Oracle Crimson Laser Beam on Reveal (dead center of playable shaft) */}
        {showLaser && (
          <div className="pointer-events-none absolute inset-y-0 left-1/2 -translate-x-1/2 flex flex-col items-center animate-laser-strike">
            <div className="w-10 sm:w-14 h-full bg-gradient-to-b from-rose-500/40 via-rose-500/25 to-rose-600/5 blur-md absolute" />
            <div className="w-[4px] h-full bg-gradient-to-b from-rose-200 via-rose-500 to-rose-600 shadow-[0_0_24px_rgba(244,63,94,0.95)]" />
            {systemWord && (
              <div className="absolute top-2.5 px-2.5 py-0.5 rounded-full bg-rose-600 border border-rose-300/70 text-[10px] font-mono font-black uppercase tracking-wider text-white shadow-[0_0_18px_rgba(244,63,94,0.75)] whitespace-nowrap max-w-[200px] truncate">
                LASER: {systemWord}
              </div>
            )}
          </div>
        )}

        {/* Radial Shockwave Burst on Reveal */}
        {(mood === 'SAFE' || isHit) && (
          <div
            key={`${level}-${mood}`}
            className={`pointer-events-none absolute w-20 h-20 rounded-full border-2 animate-shockwave ${
              mood === 'SAFE' ? 'border-lime-400 translate-x-[76px]' : 'border-rose-500'
            }`}
          />
        )}

        {/* The Animated Ghost Probe Mascot */}
        <div className={`relative ${probeAnimClass}`}>
          <GhostProbeMascot
            mood={mood}
            size={compact ? 64 : 74}
            typingActive={typingActive}
          />
        </div>

        {/* Status Callout Floating Pill — centered strictly inside playable shaft */}
        {mood === 'SAFE' && lastDepthDelta > 0 && (
          <div className="pointer-events-none absolute bottom-7 sm:bottom-2.5 inset-x-3 flex justify-center animate-depth-pop">
            <span className="px-3 py-1 rounded-full bg-lime-950/85 border border-lime-400/60 text-lime-200 font-mono font-black text-[10px] sm:text-xs inline-flex items-center gap-1.5 shadow-[0_0_20px_rgba(163,230,53,0.35)] max-w-full truncate backdrop-blur-md">
              <ShieldCheck className="w-3.5 h-3.5 text-lime-300 shrink-0" />
              <span className="truncate">DODGED! −{lastDepthDelta}m</span>
              {lastPointsDelta > 0 && (
                <span className="text-white inline-flex items-center gap-0.5 shrink-0">
                  · <Zap className="w-3 h-3 text-lime-300" />+{lastPointsDelta}
                </span>
              )}
              {lastRarity === 'RARE' && (
                <span className="px-1.5 py-0.5 rounded bg-lime-400 text-slate-950 text-[9px] leading-none shrink-0">
                  DEEP CUT
                </span>
              )}
            </span>
          </div>
        )}

        {mood === 'REPEATED' && (
          <div className="pointer-events-none absolute bottom-7 sm:bottom-2.5 inset-x-3 flex justify-center animate-depth-pop">
            <span className="px-3 py-1 rounded-full bg-rose-950/90 border border-rose-400/70 text-rose-100 font-mono font-black text-[10px] sm:text-xs inline-flex items-center gap-1.5 whitespace-nowrap backdrop-blur-md">
              <ShieldOff className="w-3.5 h-3.5 text-rose-300 shrink-0" />
              INTERCEPTED BY ORACLE · −1 LIFE
            </span>
          </div>
        )}

        {mood === 'TIMEOUT' && (
          <div className="pointer-events-none absolute bottom-7 sm:bottom-2.5 inset-x-3 flex justify-center animate-depth-pop">
            <span className="px-3 py-1 rounded-full bg-amber-950/90 border border-amber-400/60 text-amber-100 font-mono font-black text-[10px] sm:text-xs inline-flex items-center gap-1.5 whitespace-nowrap backdrop-blur-md">
              EMP TIMEOUT · −1 LIFE
            </span>
          </div>
        )}

        {mood === 'IDLE' && prepSecondsLeft !== null && prepSecondsLeft > 0 && (
          <div className="pointer-events-none absolute bottom-7 sm:bottom-2.5 inset-x-3 flex justify-center">
            <span className="px-3.5 py-1 rounded-full bg-cyan-950/90 border border-cyan-400/60 text-cyan-100 font-mono font-black text-[10px] sm:text-xs uppercase tracking-[0.14em] inline-flex items-center gap-1.5 shadow-[0_0_18px_rgba(34,211,238,0.35)] backdrop-blur-md">
              Read Hint · Typing Unlocks in {prepSecondsLeft}s
            </span>
          </div>
        )}

        {mood === 'LOCKED' && (
          <div className="pointer-events-none absolute bottom-7 sm:bottom-2.5 inset-x-3 flex justify-center">
            <span className="px-3 py-1 rounded-full bg-cyan-950/85 border border-cyan-400/50 text-cyan-200 font-mono font-bold text-[10px] uppercase tracking-wider whitespace-nowrap backdrop-blur-md">
              Stealth Cloak Engaged · Awaiting Scan
            </span>
          </div>
        )}

        {mood === 'DESCENDING' && (
          <div className="absolute inset-0 bg-black/25 backdrop-blur-[1px] flex items-end justify-center pb-7 sm:pb-3.5 px-3">
            <span className="px-3.5 py-1.5 rounded-full bg-orange-500/25 border border-orange-300/60 text-amber-100 font-mono font-black text-[10px] sm:text-xs uppercase tracking-[0.16em] inline-flex items-center gap-1.5 animate-pulse shadow-[0_0_24px_rgba(251,146,60,0.45)]">
              <ArrowDown className="w-3.5 h-3.5 animate-bounce shrink-0" />
              Breaching Level {level + 1}
              {nextTimerSec ? ` · ${nextTimerSec}s Clock` : ''}
            </span>
          </div>
        )}
      </div>

      {/* RIGHT VERTICAL DEPTH RULER (Desktop & Tablet — Krillion signature spatial marker) */}
      <div
        className="hidden sm:flex absolute inset-y-2.5 right-2.5 w-20 rounded-2xl bg-black/45 border border-white/[0.08] backdrop-blur-md px-2 py-2 flex-col justify-between z-20"
        aria-label="Vertical signal depth ruler"
      >
        {/* Background Layer Bands */}
        <div className="relative flex-1 w-full">
          {/* Vertical Spine */}
          <div className="absolute right-1.5 top-1 bottom-1 w-[2px] rounded-full bg-white/15" />

          {/* Filled Descent Track */}
          <div
            className="absolute right-1.5 top-1 w-[2px] rounded-full transition-all duration-700 ease-out"
            style={{
              height: `${Math.max(4, youPercent - 2)}%`,
              background: 'linear-gradient(180deg, #fb923c, #f43f5e, #a3e635)',
            }}
          />

          {/* Tick Labels (auto-fade when close to glowing YOU marker so they never overlap) */}
          {ticks.map((t) => {
            const pct = Math.max(6, Math.min(94, (t / rulerMax) * 100));
            const overlapsYou = Math.abs(pct - youPercent) < 12;
            return (
              <div
                key={t}
                className={`absolute right-3 flex items-center gap-1 -translate-y-1/2 transition-opacity duration-300 ${
                  overlapsYou ? 'opacity-0' : 'opacity-100'
                }`}
                style={{ top: `${pct}%` }}
              >
                <span className="text-[8px] font-mono text-slate-500 tabular-nums">
                  {t === 0 ? '0m' : `-${t}`}
                </span>
                <span className="w-1.5 h-px bg-white/25" />
              </div>
            );
          })}

          {/* Layer Threshold Subtle Ticks */}
          {MIND_LAYERS.filter((l) => l.minDepth > 0 && l.minDepth < rulerMax).map((l) => (
            <span
              key={l.id}
              title={l.label}
              className="absolute right-1 w-2.5 h-[2px] rounded-full opacity-70"
              style={{
                top: `${(l.minDepth / rulerMax) * 100}%`,
                backgroundColor: l.accentHex,
              }}
            />
          ))}

          {/* Rival Dots in Multiplayer */}
          {rivalMarkers
            ?.filter((r) => !r.isMe)
            .map((r) => {
              const rPct = Math.max(4, Math.min(94, (r.depthMeters / rulerMax) * 100));
              return (
                <span
                  key={r.userId}
                  title={`${r.username}: -${r.depthMeters}m`}
                  className={`absolute right-[3px] w-2 h-2 rounded-full -translate-y-1/2 transition-all duration-700 ${
                    r.isAlive ? 'bg-cyan-300 shadow-[0_0_6px_rgba(34,211,238,0.8)]' : 'bg-slate-600'
                  }`}
                  style={{ top: `${rPct}%` }}
                />
              );
            })}

          {/* Glowing YOU Depth Marker */}
          <div
            className="absolute left-0 right-0 flex items-center justify-end gap-1 -translate-y-1/2 transition-all duration-700 ease-out"
            style={{ top: `${youPercent}%` }}
          >
            <span className="px-1.5 py-0.5 rounded bg-lime-400 text-slate-950 font-mono font-black text-[8px] leading-none shadow-[0_0_10px_rgba(163,230,53,0.75)]">
              YOU
            </span>
            <span className="w-2.5 h-2.5 rounded-full bg-lime-300 ring-2 ring-slate-950 shrink-0" />
          </div>
        </div>
      </div>
    </div>
  );
};
