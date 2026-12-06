import { LyricsDifficulty, LyricsWaveformThemeId } from '@wordchain/shared';
import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  Flame,
  Heart,
  Music,
  Sparkles,
  XCircle,
} from 'lucide-react';
import React, { useEffect } from 'react';
import { LyricsWaveform } from './LyricsWaveform.js';

export interface LyricsGameplayViewProps {
  modeTitle: string;
  questionNumber: number;
  totalQuestions?: number; // Omitted or dynamic in Time Attack / Survival
  progressStates?: ('pending' | 'current' | 'correct' | 'wrong')[];
  score: number;
  streak: number;
  timeLeftSec?: number;
  timeLimitSec?: number;
  timeDeltaFlash?: { text: string; positive: boolean } | null;
  livesRemaining?: number;
  maxLives?: number;
  lyricLine1: string;
  lyricLine2: string;
  difficulty: LyricsDifficulty;
  badgeHint: string; // e.g. "Easy · Air Supply" or "Normal · OPM 2020s"
  choices: [string, string, string, string];
  selectedChoiceIndex: number | null;
  revealedCorrectIndex: number | null; // non-null when answer is revealed
  revealedSongMeta?: { songTitle: string; artist: string; year: number } | null;
  eliminatedIndices?: number[]; // For 50/50 hint
  canUse5050?: boolean;
  hints5050Left?: number;
  onUse5050?: () => void;
  onSelectChoice: (index: number) => void;
  onExit?: () => void;
  waveformTheme?: LyricsWaveformThemeId;
  footerPrompt?: string;
  lockedWaitBanner?: string;
  pointsDeltaFlash?: number | null;
}

const CHOICE_LETTERS = ['A', 'B', 'C', 'D'] as const;

export const LyricsGameplayView: React.FC<LyricsGameplayViewProps> = ({
  modeTitle,
  questionNumber,
  totalQuestions,
  progressStates,
  score,
  streak,
  timeLeftSec,
  timeLimitSec,
  timeDeltaFlash,
  livesRemaining,
  maxLives = 3,
  lyricLine1,
  lyricLine2,
  difficulty,
  badgeHint,
  choices,
  selectedChoiceIndex,
  revealedCorrectIndex,
  revealedSongMeta,
  eliminatedIndices = [],
  canUse5050 = false,
  hints5050Left = 0,
  onUse5050,
  onSelectChoice,
  onExit,
  waveformTheme = 'NEON_PULSE',
  footerPrompt = 'Tap the correct answer to continue',
  lockedWaitBanner,
  pointsDeltaFlash,
}) => {
  const isLocked = selectedChoiceIndex !== null || revealedCorrectIndex !== null;

  // Keyboard shortcuts: A/B/C/D or 1/2/3/4
  useEffect(() => {
    if (isLocked) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      const k = e.key.toUpperCase();
      let idx = -1;
      if (k === 'A' || k === '1') idx = 0;
      else if (k === 'B' || k === '2') idx = 1;
      else if (k === 'C' || k === '3') idx = 2;
      else if (k === 'D' || k === '4') idx = 3;
      if (idx >= 0 && !eliminatedIndices.includes(idx)) {
        onSelectChoice(idx);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isLocked, eliminatedIndices, onSelectChoice]);

  // Split lyricLine2 around '____' to render a glowing blank pill (or revealed answer!)
  const renderLine2 = () => {
    const parts = lyricLine2.split('____');
    if (parts.length < 2) return lyricLine2;
    const revealedWord =
      revealedCorrectIndex !== null ? choices[revealedCorrectIndex] : null;
    return (
      <>
        {parts[0]}
        {revealedWord ? (
          <span className="inline-block px-2.5 py-0.5 mx-1 rounded-lg bg-emerald-500/20 border border-emerald-400/50 text-emerald-300 font-black">
            {revealedWord}
          </span>
        ) : (
          <span className="inline-block min-w-[78px] mx-1 border-b-[3px] border-violet-400 text-violet-300/80 tracking-widest">
            ____
          </span>
        )}
        {parts.slice(1).join('____')}
      </>
    );
  };

  const timerPct =
    timeLeftSec !== undefined && timeLimitSec && timeLimitSec > 0
      ? Math.max(0, Math.min(100, (timeLeftSec / timeLimitSec) * 100))
      : null;

  return (
    <div className="w-full max-w-lg mx-auto rounded-[26px] sm:rounded-[30px] bg-[#0B0816] border border-violet-500/25 shadow-[0_24px_80px_rgba(10,6,24,0.85)] overflow-hidden">
      {/* Top Mode Header (Reference Image 5) */}
      <div className="px-3.5 sm:px-5 pt-4 sm:pt-5 pb-2.5 sm:pb-3 flex items-center justify-between gap-2 border-b border-white/[0.06]">
        <div className="flex items-center gap-2">
          {onExit ? (
            <button
              onClick={onExit}
              className="p-1.5 rounded-xl bg-white/[0.04] hover:bg-white/[0.09] text-slate-300 hover:text-white transition-colors cursor-pointer"
              title="Leave Match"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
          ) : (
            <Music className="w-4 h-4 text-violet-400" />
          )}
        </div>

        <span className="text-xs sm:text-sm font-display font-black uppercase tracking-[0.18em] text-violet-300">
          {modeTitle}
        </span>

        <div className="flex items-center gap-2">
          {timeLeftSec !== undefined && (
            <div className="relative flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#16102B] border border-violet-500/30 font-mono font-black text-xs">
              <Clock
                className={`w-3.5 h-3.5 ${
                  timeLeftSec <= 5 ? 'text-rose-400 animate-pulse' : 'text-cyan-400'
                }`}
              />
              <span className={timeLeftSec <= 5 ? 'text-rose-300' : 'text-white'}>
                {Math.ceil(timeLeftSec)}s
              </span>
              {timeDeltaFlash && (
                <span
                  className={`absolute -bottom-5 right-0 text-[11px] font-mono font-black animate-bounce ${
                    timeDeltaFlash.positive ? 'text-emerald-400' : 'text-rose-400'
                  }`}
                >
                  {timeDeltaFlash.text}
                </span>
              )}
            </div>
          )}
          <LyricsWaveform theme={waveformTheme} barCount={5} heightPx={18} animated={!isLocked} />
        </div>
      </div>

      {/* 3-Column Telemetry Strip (Reference Image 5) */}
      <div className="px-5 pt-4 pb-3 space-y-3">
        <div className="grid grid-cols-3 items-center text-center">
          <div className="text-left">
            <span className="text-[10px] font-mono uppercase tracking-[0.14em] text-slate-400 block">
              {livesRemaining !== undefined ? 'LIVES' : 'QUESTION'}
            </span>
            {livesRemaining !== undefined ? (
              <div className="flex items-center gap-1 mt-0.5">
                {Array.from({ length: maxLives }, (_, i) => (
                  <Heart
                    key={i}
                    className={`w-4 h-4 transition-all ${
                      i < livesRemaining
                        ? 'text-rose-500 fill-rose-500 drop-shadow-[0_0_6px_rgba(244,63,94,0.6)]'
                        : 'text-slate-700'
                    }`}
                  />
                ))}
              </div>
            ) : (
              <span className="font-mono font-black text-base text-white">
                {questionNumber}
                {totalQuestions ? ` / ${totalQuestions}` : ''}
              </span>
            )}
          </div>

          <div className="relative">
            <span className="text-[10px] font-mono uppercase tracking-[0.14em] text-slate-400 block">
              SCORE
            </span>
            <span className="font-mono font-black text-base text-amber-400">
              {score.toLocaleString()}
            </span>
            {pointsDeltaFlash ? (
              <span className="absolute -top-1 right-1 text-[11px] font-mono font-black text-emerald-400 animate-fadeIn">
                +{pointsDeltaFlash}
              </span>
            ) : null}
          </div>

          <div className="text-right">
            <span className="text-[10px] font-mono uppercase tracking-[0.14em] text-slate-400 block">
              STREAK
            </span>
            <span className="inline-flex items-center justify-end gap-1 font-mono font-black text-base text-orange-400">
              <Flame className={`w-4 h-4 ${streak >= 3 ? 'fill-orange-400' : ''}`} />
              {streak}
            </span>
          </div>
        </div>

        {/* Segmented Question Progress Bar (Reference Image 5) */}
        {progressStates && progressStates.length > 0 && (
          <div className="flex items-center gap-1">
            {progressStates.map((st, i) => (
              <div
                key={i}
                className={`h-1.5 flex-1 rounded-full transition-all duration-300 ${
                  st === 'correct'
                    ? 'bg-emerald-400'
                    : st === 'wrong'
                    ? 'bg-rose-500'
                    : st === 'current'
                    ? 'bg-violet-400 shadow-[0_0_8px_rgba(167,139,250,0.8)]'
                    : 'bg-[#211A3B]'
                }`}
              />
            ))}
          </div>
        )}

        {/* Smooth Timer Bar */}
        {timerPct !== null && (
          <div className="h-1 w-full rounded-full bg-[#1B1433] overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-200 ${
                timerPct <= 25
                  ? 'bg-rose-500'
                  : timerPct <= 50
                  ? 'bg-amber-400'
                  : 'bg-gradient-to-r from-violet-500 to-cyan-400'
              }`}
              style={{ width: `${timerPct}%` }}
            />
          </div>
        )}
      </div>

      {/* Central Lyric Prompt Card (Reference Image 5) */}
      <div className="px-3.5 sm:px-5 pb-3 sm:pb-3.5">
        <div className="relative rounded-3xl bg-[#16102B] border border-violet-500/20 px-4 sm:px-5 py-4 sm:py-6 text-center space-y-2.5 sm:space-y-3 overflow-hidden">
          <div className="absolute -top-12 left-1/2 -translate-x-1/2 w-56 h-24 bg-violet-500/15 blur-2xl rounded-full pointer-events-none" />

          <div className="relative z-10 flex justify-center">
            <LyricsWaveform theme={waveformTheme} barCount={7} heightPx={28} animated={!isLocked} />
          </div>

          <span className="relative z-10 text-[10px] sm:text-[11px] font-mono font-bold uppercase tracking-[0.2em] text-slate-400 block">
            COMPLETE THE LYRICS
          </span>

          <div className="relative z-10 space-y-1.5">
            <p className="text-base sm:text-xl font-bold text-white leading-snug">
              {lyricLine1}
            </p>
            <p className="text-base sm:text-xl font-bold text-white leading-snug">
              {renderLine2()}
            </p>
          </div>

          <div className="relative z-10 pt-1 flex flex-wrap items-center justify-center gap-2">
            <span className="inline-flex items-center px-3 py-1 rounded-full bg-[#241B42] border border-violet-400/20 text-[11px] font-semibold text-violet-200">
              {badgeHint}
            </span>
            <span
              className={`inline-flex items-center px-2.5 py-1 rounded-full text-[10px] font-mono font-bold uppercase border ${
                difficulty === 'EASY'
                  ? 'bg-emerald-500/15 border-emerald-400/30 text-emerald-300'
                  : difficulty === 'HARD'
                  ? 'bg-rose-500/15 border-rose-400/30 text-rose-300'
                  : 'bg-amber-500/15 border-amber-400/30 text-amber-300'
              }`}
            >
              {difficulty}
            </span>
          </div>

          {revealedSongMeta && (
            <div className="relative z-10 pt-2 border-t border-white/[0.07] text-xs text-slate-300 animate-fadeIn">
              <span className="font-bold text-white">{revealedSongMeta.songTitle}</span>
              <span className="text-slate-500"> · </span>
              <span className="text-violet-300">{revealedSongMeta.artist}</span>
              <span className="text-slate-500"> ({revealedSongMeta.year})</span>
            </div>
          )}
        </div>
      </div>

      {/* 4 Tap-to-Answer Option Cards (Reference Image 5) */}
      <div className="px-3.5 sm:px-5 pb-3 sm:pb-3.5 space-y-2">
        {choices.map((choiceText, idx) => {
          const isEliminated = eliminatedIndices.includes(idx);
          const isSelected = selectedChoiceIndex === idx;
          const isRevealedCorrect = revealedCorrectIndex === idx;
          const isRevealedWrong =
            revealedCorrectIndex !== null && isSelected && revealedCorrectIndex !== idx;

          let cardClass =
            'bg-[#16102B] border-[#2A1F4D] hover:border-violet-400/70 hover:bg-[#1E163B] text-white';
          let badgeClass = 'bg-[#261D45] text-slate-300 border-white/10';

          if (isEliminated) {
            cardClass = 'bg-[#100C1E]/50 border-white/[0.04] text-slate-600 opacity-35 cursor-not-allowed';
          } else if (isRevealedCorrect) {
            cardClass =
              'bg-emerald-500/18 border-emerald-400 text-emerald-100 shadow-[0_0_24px_rgba(16,185,129,0.28)]';
            badgeClass = 'bg-emerald-500 text-slate-950 border-emerald-400';
          } else if (isRevealedWrong) {
            cardClass =
              'bg-rose-500/18 border-rose-500 text-rose-100 shadow-[0_0_24px_rgba(244,63,94,0.25)]';
            badgeClass = 'bg-rose-500 text-white border-rose-400';
          } else if (isSelected && revealedCorrectIndex === null) {
            cardClass = 'bg-violet-600/25 border-violet-400 text-white shadow-[0_0_20px_rgba(139,92,246,0.3)]';
            badgeClass = 'bg-violet-500 text-white border-violet-300';
          }

          return (
            <button
              key={idx}
              type="button"
              disabled={isLocked || isEliminated}
              onClick={() => onSelectChoice(idx)}
              className={`w-full px-4 py-3 rounded-2xl border flex items-center justify-between gap-3 transition-all text-left ${
                !isLocked && !isEliminated ? 'cursor-pointer active:scale-[0.99]' : 'cursor-default'
              } ${cardClass}`}
            >
              <div className="flex items-center gap-3.5 min-w-0">
                <span
                  className={`w-8 h-8 rounded-xl border font-mono font-black text-xs flex items-center justify-center shrink-0 ${badgeClass}`}
                >
                  {CHOICE_LETTERS[idx]}
                </span>
                <span className={`font-bold text-sm sm:text-base leading-snug break-words ${isEliminated ? 'line-through' : ''}`}>
                  {choiceText}
                </span>
              </div>

              {isRevealedCorrect && <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />}
              {isRevealedWrong && <XCircle className="w-5 h-5 text-rose-400 shrink-0" />}
            </button>
          );
        })}
      </div>

      {/* Footer: 50/50 Hint (Classic/Survival) or Status Text */}
      <div className="px-5 pb-5 pt-1 flex items-center justify-between gap-2">
        {canUse5050 && !isLocked && eliminatedIndices.length === 0 ? (
          <button
            type="button"
            disabled={hints5050Left <= 0}
            onClick={onUse5050}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 disabled:opacity-40 border border-amber-400/35 text-amber-300 text-xs font-mono font-bold transition-colors cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>50/50 Hint ({hints5050Left})</span>
          </button>
        ) : (
          <span />
        )}

        <p className="text-xs text-slate-400 text-center flex-1">
          {lockedWaitBanner || footerPrompt}
        </p>

        <span className="text-[10px] font-mono text-slate-600 hidden sm:inline">Keys A–D</span>
      </div>
    </div>
  );
};
