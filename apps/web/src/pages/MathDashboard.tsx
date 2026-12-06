import {
  DEFAULT_MATH_DIFFICULTY,
  MATH_DIFFICULTY_CONFIGS,
  MATH_DIFFICULTY_ORDER,
  MathDifficulty,
  MathOperationMode,
  RANK_TIER_CONFIGS,
  getMathDifficultyForRankTier,
} from '@wordchain/shared';
import {
  Bot,
  Calculator,
  Crown,
  Dumbbell,
  Flame,
  Gauge,
  Info,
  KeyRound,
  Lock,
  ShieldCheck,
  Swords,
  Users,
  Zap,
} from 'lucide-react';
import React, { useState } from 'react';
import { RankEmblem } from '../components/RankEmblem.js';
import { useAuth } from '../context/AuthContext.js';
import { useMathGame } from '../context/MathGameContext.js';

interface MathDashboardProps {
  onOpenAuth: (tab?: 'login' | 'register') => void;
  onOpenPrivateModal: () => void;
  onOpenPractice: () => void;
}

const CASUAL_OP_OPTIONS: { value: MathOperationMode; label: string }[] = [
  { value: 'MIXED', label: 'Balanced Mix (+ − × ÷)' },
  { value: 'ADD', label: 'Addition (+)' },
  { value: 'SUBTRACT', label: 'Subtraction (−)' },
  { value: 'MULTIPLY', label: 'Multiplication (×)' },
  { value: 'DIVIDE', label: 'Division (÷ 4-Choice)' },
];

export const MathDashboard: React.FC<MathDashboardProps> = ({
  onOpenAuth,
  onOpenPrivateModal,
  onOpenPractice,
}) => {
  const { user, loginAsGuest } = useAuth();
  const { joinQueue } = useMathGame();
  const [casualOpMode, setCasualOpMode] = useState<MathOperationMode>('MIXED');
  const [casualDifficulty, setCasualDifficulty] = useState<MathDifficulty>(DEFAULT_MATH_DIFFICULTY);

  const mathRank = user?.gameRanks?.MATHRACE || {
    tier: 'NURSERY' as const,
    division: 3,
    rankExp: 0,
    scientistPoints: 0,
    hiddenMmr: 1000,
  };

  const tierCfg = RANK_TIER_CONFIGS[mathRank.tier];
  const rankedDifficulty = getMathDifficultyForRankTier(mathRank.tier);
  const rankedDiffCfg = MATH_DIFFICULTY_CONFIGS[rankedDifficulty];
  const matchesPlayed = user?.profile?.totalMatches || 0;
  const rankedMatchesNeeded = Math.max(0, 3 - matchesPlayed);
  const isRankedUnlocked = !!user?.emailVerified && rankedMatchesNeeded === 0;

  const handlePlayCasual = () => {
    if (!user) {
      onOpenAuth('login');
      return;
    }
    joinQueue('CASUAL', casualOpMode, casualDifficulty);
  };

  const handlePlayRanked = () => {
    if (!user) {
      onOpenAuth('login');
      return;
    }
    joinQueue('RANKED', 'MIXED');
  };

  const handlePrivate = () => {
    if (!user) {
      onOpenAuth('login');
      return;
    }
    onOpenPrivateModal();
  };

  return (
    <div className="w-full min-w-0 max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-4 sm:py-8 space-y-5 sm:space-y-6 animate-fadeIn">
      {/* Executive Obsidian Hero */}
      <section className="relative overflow-hidden rounded-3xl obsidian-panel bg-obsidian-grid">
        <div className="h-[2px] w-full bg-gradient-to-r from-amber-300 via-amber-500 to-orange-500" />
        <div className="absolute -top-24 -right-24 w-80 h-80 bg-amber-500/12 blur-[110px] rounded-full pointer-events-none" />

        <div className="relative z-10 p-4 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-5 sm:gap-6">
          <div className="space-y-3 sm:space-y-3.5 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-400/12 border border-amber-400/30 text-amber-300 text-[10px] font-mono font-bold uppercase tracking-[0.14em] sm:tracking-[0.16em]">
              <Calculator className="w-3.5 h-3.5 shrink-0" />
              <span>Arena 02 · MathBlitz Speed Arithmetic</span>
            </div>

            <h1 className="font-display text-2xl sm:text-4xl font-bold text-white tracking-tight leading-tight">
              Pick in <span className="text-amber-300">3 Seconds</span>. Solve First to{' '}
              <span className="text-orange-400">Rule 10 Rounds</span>.
            </h1>

            <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
              Every player selects a hidden random number across 5 difficulty tiers (1–9 up to 1–200). After 3 seconds, all numbers reveal into one shared equation (+, −, ×, or 4-choice ÷). Speed placement points determine the champion.
            </p>

            <div className="flex flex-wrap gap-2 text-[10px] font-mono text-slate-300 pt-1">
              <span className="px-2.5 py-1 rounded-lg obsidian-inset">10 Rounds</span>
              <span className="px-2.5 py-1 rounded-lg obsidian-inset">3s Number Pick</span>
              <span className="px-2.5 py-1 rounded-lg obsidian-inset">60s Solve Race</span>
              <span className="px-2.5 py-1 rounded-lg obsidian-inset">5 Difficulties (1–9 to 1–200)</span>
            </div>
          </div>

          {/* MathBlitz Standing Card */}
          <div className="shrink-0 w-full lg:w-72 rounded-2xl obsidian-inset p-4 sm:p-5 space-y-3">
            {user ? (
              <>
                <div className="flex items-center justify-between text-[10px] font-mono uppercase tracking-[0.16em] text-slate-400 font-bold">
                  <span>MathBlitz Standing</span>
                  <span className="text-amber-300">LVL {user.profile.accountLevel}</span>
                </div>
                <RankEmblem
                  tier={mathRank.tier}
                  division={mathRank.division}
                  scientistPoints={mathRank.scientistPoints}
                  size="md"
                />
                {tierCfg && (
                  <div className="space-y-1.5">
                    <div className="flex justify-between text-[10px] font-mono text-slate-400">
                      <span>{mathRank.tier === 'SCIENTIST' ? 'Scientist Points' : 'Rank EXP'}</span>
                      <span className="text-slate-200 font-bold">
                        {mathRank.tier === 'SCIENTIST'
                          ? `${mathRank.scientistPoints} SP`
                          : `${mathRank.rankExp} / ${tierCfg.expPerDivision || 100}`}
                      </span>
                    </div>
                    <div className="h-1.5 rounded-full bg-white/[0.08] overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-amber-300 to-orange-500 rounded-full transition-all"
                        style={{
                          width: `${
                            mathRank.tier === 'SCIENTIST'
                              ? 100
                              : Math.min(100, Math.round((mathRank.rankExp / (tierCfg.expPerDivision || 100)) * 100))
                          }%`,
                        }}
                      />
                    </div>
                  </div>
                )}
              </>
            ) : (
              <div className="space-y-2.5">
                <span className="text-[10px] font-mono uppercase tracking-[0.16em] font-bold text-amber-300 block">
                  Executive Access
                </span>
                <button
                  onClick={() => onOpenAuth('login')}
                  className="w-full py-2.5 rounded-xl bg-gradient-to-r from-amber-300 to-orange-500 text-slate-950 font-black text-xs cursor-pointer shadow-glowGold"
                >
                  Sign In / Register
                </button>
                <button
                  onClick={() => loginAsGuest().catch(() => {})}
                  className="w-full py-2 rounded-xl border border-white/[0.12] hover:border-amber-400/50 text-slate-300 text-xs font-bold cursor-pointer"
                >
                  Instant Guest Pass
                </button>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Mode Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {/* CASUAL ARENA */}
        <div className="obsidian-card hover:border-amber-400/45 rounded-3xl p-6 flex flex-col justify-between gap-5 transition-all">
          <div className="space-y-3.5">
            <div className="flex items-center justify-between">
              <div className="w-11 h-11 rounded-2xl bg-amber-400/12 border border-amber-400/30 flex items-center justify-center text-amber-300">
                <Zap className="w-5 h-5" />
              </div>
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold uppercase tracking-wider bg-emerald-500/12 text-emerald-300 border border-emerald-500/25">
                2–6 Players · Bot Fill
              </span>
            </div>

            <div>
              <h2 className="text-xl font-display font-bold text-white">Casual Matchmaking</h2>
              <p className="text-xs sm:text-sm text-slate-400 mt-1">
                Fast 10-round public lobbies with XP rewards. Practice every operation with zero rank risk.
              </p>
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] font-mono uppercase tracking-[0.14em] text-slate-400 font-bold block">
                Operation Focus
              </label>
              <select
                value={casualOpMode}
                onChange={(e) => setCasualOpMode(e.target.value as MathOperationMode)}
                className="w-full obsidian-inset rounded-xl px-3.5 py-2.5 text-xs font-bold text-slate-100 outline-none focus:border-amber-400/60"
              >
                {CASUAL_OP_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value} className="bg-[#0A0E1A]">
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] font-mono uppercase tracking-[0.14em] text-slate-400 font-bold flex items-center gap-1.5">
                <Gauge className="w-3.5 h-3.5 text-cyan-400" />
                <span>Number Difficulty</span>
              </label>
              <select
                value={casualDifficulty}
                onChange={(e) => setCasualDifficulty(e.target.value as MathDifficulty)}
                className="w-full obsidian-inset rounded-xl px-3.5 py-2.5 text-xs font-bold text-slate-100 outline-none focus:border-cyan-400/60"
              >
                {MATH_DIFFICULTY_ORDER.map((diffKey) => {
                  const cfg = MATH_DIFFICULTY_CONFIGS[diffKey];
                  return (
                    <option key={diffKey} value={diffKey} className="bg-[#0A0E1A]">
                      {cfg.label} ({cfg.minNumber}–{cfg.maxNumber})
                    </option>
                  );
                })}
              </select>
            </div>
          </div>

          <button
            onClick={handlePlayCasual}
            className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-amber-300 via-amber-400 to-orange-500 hover:from-amber-200 hover:to-orange-400 text-slate-950 font-black text-sm flex items-center justify-center gap-2 shadow-glowGold transition-all cursor-pointer"
          >
            <Swords className="w-4 h-4" />
            <span>Find Casual Match</span>
          </button>
        </div>

        {/* RANKED ARENA */}
        <div className="obsidian-card hover:border-rose-400/45 rounded-3xl p-6 flex flex-col justify-between gap-5 transition-all">
          <div className="space-y-3.5">
            <div className="flex items-center justify-between">
              <div className="w-11 h-11 rounded-2xl bg-rose-500/12 border border-rose-400/30 flex items-center justify-center text-rose-300">
                <Crown className="w-5 h-5" />
              </div>
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold uppercase tracking-wider bg-rose-500/12 text-rose-300 border border-rose-500/25">
                Competitive Ladder
              </span>
            </div>

            <div>
              <h2 className="text-xl font-display font-bold text-white">Ranked Arena (Mixed Ops)</h2>
              <p className="text-xs sm:text-sm text-slate-400 mt-1">
                MMR-matched 10-round showdown scaling random numbers from Easy (1–9) up to Math-God (1–200) as you climb.
              </p>
            </div>

            <div className="px-3.5 py-2.5 rounded-xl bg-amber-400/10 border border-amber-400/25 text-[11px] font-mono text-amber-200 flex items-center justify-between gap-2">
              <span>Current Difficulty Scale</span>
              <span className="font-black text-amber-300">
                {rankedDiffCfg.label} ({rankedDiffCfg.minNumber}–{rankedDiffCfg.maxNumber})
              </span>
            </div>

            <div className="p-3 rounded-xl obsidian-inset text-xs flex items-start gap-2">
              {isRankedUnlocked ? (
                <>
                  <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  <span className="text-emerald-300 font-semibold">
                    Ranked Eligible! Your MathBlitz Rank standings update automatically every match.
                  </span>
                </>
              ) : (
                <>
                  <Info className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                  <span className="text-slate-300">
                    {!user?.emailVerified ? 'Verify your email in Profile/Auth modal. ' : ''}
                    {rankedMatchesNeeded > 0
                      ? `Complete ${rankedMatchesNeeded} Casual match${rankedMatchesNeeded > 1 ? 'es' : ''} to unlock Ranked.`
                      : 'Sign in with a verified account to play Ranked.'}
                  </span>
                </>
              )}
            </div>
          </div>

          <button
            onClick={handlePlayRanked}
            disabled={!!user && !isRankedUnlocked}
            className={`w-full py-3.5 rounded-2xl font-black text-sm flex items-center justify-center gap-2 transition-all ${
              !user || isRankedUnlocked
                ? 'bg-gradient-to-r from-rose-500 to-orange-500 hover:from-rose-400 hover:to-orange-400 text-white shadow-glowRose cursor-pointer'
                : 'bg-white/[0.04] text-slate-500 border border-white/[0.06] cursor-not-allowed'
            }`}
          >
            {user && !isRankedUnlocked ? <Lock className="w-4 h-4" /> : <Flame className="w-4 h-4" />}
            <span>{user && !isRankedUnlocked ? 'Ranked Locked' : 'Enter Ranked Queue'}</span>
          </button>
        </div>

        {/* PRIVATE ROOM */}
        <div className="obsidian-card hover:border-violet-400/45 rounded-3xl p-6 flex flex-col justify-between gap-5 transition-all">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="w-11 h-11 rounded-2xl bg-violet-500/12 border border-violet-400/30 flex items-center justify-center text-violet-300">
                <KeyRound className="w-5 h-5" />
              </div>
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold uppercase tracking-wider bg-violet-500/12 text-violet-300 border border-violet-500/25">
                Host Kick · Voice · Chat
              </span>
            </div>

            <div>
              <h2 className="text-xl font-display font-bold text-white">Private Room (2–6 Players)</h2>
              <p className="text-xs sm:text-sm text-slate-400 mt-1">
                Create a custom code room for friends with selectable difficulty, operations (+, −, ×, ÷, or Mix), AI bot fill, live chat &amp; Open Mic voice.
              </p>
            </div>
          </div>

          <button
            onClick={handlePrivate}
            className="w-full py-3.5 rounded-2xl bg-white/[0.06] hover:bg-violet-500 text-violet-200 hover:text-white border border-violet-400/30 font-bold text-sm flex items-center justify-center gap-2 transition-all cursor-pointer"
          >
            <Users className="w-4 h-4" />
            <span>Host or Join Private Room</span>
          </button>
        </div>

        {/* SOLO PRACTICE */}
        <div className="obsidian-card hover:border-emerald-400/45 rounded-3xl p-6 flex flex-col justify-between gap-5 transition-all">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="w-11 h-11 rounded-2xl bg-emerald-500/12 border border-emerald-400/30 flex items-center justify-center text-emerald-300">
                <Dumbbell className="w-5 h-5" />
              </div>
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold uppercase tracking-wider bg-emerald-500/12 text-emerald-300 border border-emerald-500/25">
                Offline Training
              </span>
            </div>

            <div>
              <h2 className="text-xl font-display font-bold text-white">Practice Simulator (vs AI Bots)</h2>
              <p className="text-xs sm:text-sm text-slate-400 mt-1">
                Hone your 3s number picks and calculation speed against 2 AI opponents across all 4 operations with zero pressure.
              </p>
            </div>
          </div>

          <button
            onClick={onOpenPractice}
            className="w-full py-3.5 rounded-2xl bg-white/[0.06] hover:bg-emerald-400 text-emerald-300 hover:text-slate-950 border border-emerald-400/30 font-bold text-sm flex items-center justify-center gap-2 transition-all cursor-pointer"
          >
            <Bot className="w-4 h-4" />
            <span>Launch Practice Arena</span>
          </button>
        </div>
      </div>
    </div>
  );
};
