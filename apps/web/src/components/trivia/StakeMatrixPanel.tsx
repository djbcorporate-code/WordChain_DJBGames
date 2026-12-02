import { TRIVIA_ALL_WAGERS, TRIVIA_MAX_SCORE, TriviaChipUsage } from '@wordchain/shared';
import { Check, Lock, X } from 'lucide-react';
import React from 'react';

interface StakeMatrixPanelProps {
  availableWagers: number[];
  chipHistory: TriviaChipUsage[];
  lockedWager?: number;
  currentScore: number;
  disabled?: boolean;
  onSelectWager: (wager: number) => void;
}

const TIER_GROUPS: {
  label: string;
  sublabel: string;
  chips: number[];
  accentText: string;
  activeBorder: string;
  activeBg: string;
}[] = [
  {
    label: 'Defensive',
    sublabel: '1 – 3 PTS',
    chips: [1, 2, 3],
    accentText: 'text-cyan-300',
    activeBorder: 'border-cyan-500/40 hover:border-cyan-400',
    activeBg: 'bg-cyan-500/10 hover:bg-cyan-500/20',
  },
  {
    label: 'Tactical',
    sublabel: '4 – 7 PTS',
    chips: [4, 5, 6, 7],
    accentText: 'text-violet-300',
    activeBorder: 'border-violet-500/40 hover:border-violet-400',
    activeBg: 'bg-violet-500/10 hover:bg-violet-500/20',
  },
  {
    label: 'High Conviction',
    sublabel: '8 – 10 PTS',
    chips: [8, 9, 10],
    accentText: 'text-amber-300',
    activeBorder: 'border-amber-500/45 hover:border-amber-400',
    activeBg: 'bg-amber-500/10 hover:bg-amber-500/20',
  },
];

export const StakeMatrixPanel: React.FC<StakeMatrixPanelProps> = ({
  availableWagers,
  chipHistory,
  lockedWager,
  currentScore,
  disabled = false,
  onSelectWager,
}) => {
  const remainingSum =
    availableWagers.reduce((acc, v) => acc + v, 0) + (lockedWager ?? 0);
  const maxPossible = currentScore + remainingSum;
  const historyByWager = new Map<number, TriviaChipUsage>();
  for (const h of chipHistory) {
    historyByWager.set(h.wager, h);
  }

  return (
    <div className="space-y-4">
      {/* Budget Telemetry Strip */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-1 text-[11px] font-mono">
        <span className="uppercase tracking-[0.16em] text-slate-400 font-bold">
          Allocate Single-Use Stake Chip ({availableWagers.length}/{TRIVIA_ALL_WAGERS.length} Left)
        </span>
        <div className="flex items-center gap-3">
          <span className="text-slate-400">
            Banked: <strong className="text-white">{currentScore}</strong>
          </span>
          <span className="text-slate-600">·</span>
          <span className="text-slate-400">
            Ceiling: <strong className="text-amber-300">{maxPossible}</strong>/{TRIVIA_MAX_SCORE}
          </span>
        </div>
      </div>

      {/* 3 Risk-Tiered Groups */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
        {TIER_GROUPS.map((group) => {
          const colSpan = group.chips.length === 4 ? 'md:col-span-5' : 'md:col-span-3.5';
          return (
            <div
              key={group.label}
              className={`rounded-2xl bg-slate-950/85 border border-slate-800/90 p-3 space-y-2.5 ${
                group.chips.length === 4 ? 'md:col-span-4' : 'md:col-span-4'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className={`text-[10px] font-mono font-black uppercase tracking-[0.16em] ${group.accentText}`}>
                  {group.label}
                </span>
                <span className="text-[10px] font-mono text-slate-500">{group.sublabel}</span>
              </div>

              <div
                className={`grid gap-2 ${
                  group.chips.length === 4 ? 'grid-cols-4' : 'grid-cols-3'
                }`}
              >
                {group.chips.map((val) => {
                  const isLockedNow = lockedWager === val;
                  const hist = historyByWager.get(val);
                  const isAvailable = availableWagers.includes(val);
                  const isClickable = isAvailable && !disabled && lockedWager === undefined;

                  if (isLockedNow) {
                    return (
                      <div
                        key={val}
                        className="relative h-14 rounded-xl bg-gradient-to-br from-violet-500 to-amber-500 text-slate-950 flex flex-col items-center justify-center shadow-glow animate-pop"
                      >
                        <span className="font-mono font-black text-xl leading-none">{val}</span>
                        <span className="text-[9px] font-mono font-black uppercase tracking-wider flex items-center gap-0.5 mt-0.5">
                          <Lock className="w-2.5 h-2.5" /> LOCK
                        </span>
                      </div>
                    );
                  }

                  if (hist) {
                    return (
                      <div
                        key={val}
                        className={`h-14 rounded-xl border flex flex-col items-center justify-center opacity-55 ${
                          hist.correct
                            ? 'bg-emerald-950/40 border-emerald-500/30 text-emerald-300'
                            : 'bg-rose-950/35 border-rose-500/25 text-rose-300'
                        }`}
                        title={`Spent on Round ${hist.roundNumber} (${hist.correct ? `+${hist.pointsEarned}` : '0 pts'})`}
                      >
                        <span className="font-mono font-bold text-base line-through leading-none">
                          {val}
                        </span>
                        <span className="text-[9px] font-mono font-bold flex items-center gap-0.5 mt-1">
                          R{hist.roundNumber}
                          {hist.correct ? (
                            <Check className="w-2.5 h-2.5 text-emerald-400" />
                          ) : (
                            <X className="w-2.5 h-2.5 text-rose-400" />
                          )}
                        </span>
                      </div>
                    );
                  }

                  if (!isAvailable) {
                    return (
                      <div
                        key={val}
                        className="h-14 rounded-xl bg-slate-900/50 border border-slate-800/70 text-slate-600 flex items-center justify-center font-mono font-bold text-base line-through"
                      >
                        {val}
                      </div>
                    );
                  }

                  return (
                    <button
                      key={val}
                      type="button"
                      disabled={!isClickable}
                      onClick={() => isClickable && onSelectWager(val)}
                      className={`h-14 rounded-xl border font-mono font-black text-lg text-white flex flex-col items-center justify-center transition-all ${
                        isClickable
                          ? `${group.activeBg} ${group.activeBorder} hover:-translate-y-0.5 active:scale-95 cursor-pointer`
                          : 'bg-slate-900/60 border-slate-800 text-slate-500 cursor-not-allowed'
                      }`}
                    >
                      <span className="leading-none">{val}</span>
                      <span className="text-[9px] font-bold text-slate-400 uppercase mt-0.5">pts</span>
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
