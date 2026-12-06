import {
  RANK_TIER_CONFIGS,
  TRIVIA_CATEGORIES,
  TRIVIA_QUESTION_BANK,
  TriviaCategoryId,
} from '@wordchain/shared';
import {
  AlertCircle,
  Bot,
  Brain,
  Crown,
  Dumbbell,
  Flame,
  Info,
  KeyRound,
  Layers,
  Lock,
  ShieldCheck,
  Sparkles,
  Swords,
  Users,
  Zap,
} from 'lucide-react';
import React, { useState } from 'react';
import { RankEmblem } from '../components/RankEmblem.js';
import { useAuth } from '../context/AuthContext.js';
import { useTriviaGame } from '../context/TriviaGameContext.js';

interface TriviaDashboardProps {
  onOpenAuth: (tab?: 'login' | 'register') => void;
  onOpenPrivateModal: () => void;
  onOpenPractice: (initialCategory?: TriviaCategoryId) => void;
}

export const TriviaDashboard: React.FC<TriviaDashboardProps> = ({
  onOpenAuth,
  onOpenPrivateModal,
  onOpenPractice,
}) => {
  const { user, loginAsGuest } = useAuth();
  const { joinQueue, error, clearError, kickedNotice, dismissKickedNotice } = useTriviaGame();
  const [casualCategory, setCasualCategory] = useState<TriviaCategoryId>('MIXED');

  const triviaRank = user?.gameRanks?.TRIVIA || {
    tier: 'NURSERY' as const,
    division: 3,
    rankExp: 0,
    scientistPoints: 0,
    hiddenMmr: 1000,
  };

  const tierCfg = RANK_TIER_CONFIGS[triviaRank.tier];
  const matchesPlayed = user?.profile?.totalMatches || 0;
  const rankedMatchesNeeded = Math.max(0, 3 - matchesPlayed);
  const isRankedUnlocked = !!user?.emailVerified && rankedMatchesNeeded === 0;

  const handlePlayCasual = () => {
    if (!user) {
      onOpenAuth('login');
      return;
    }
    joinQueue('CASUAL', casualCategory);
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
      {/* Alerts */}
      {(error || kickedNotice) && (
        <div className="rounded-2xl border border-rose-500/40 bg-rose-950/50 px-4 py-3 flex items-center justify-between gap-3 text-xs text-rose-200">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
            <span>{error || kickedNotice}</span>
          </div>
          <button
            onClick={() => {
              clearError();
              dismissKickedNotice();
            }}
            className="text-rose-300 hover:text-white font-bold cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* TriviaLab Command Hero */}
      <section className="relative overflow-hidden rounded-3xl obsidian-panel bg-obsidian-grid">
        <div className="h-[2px] w-full bg-gradient-to-r from-amber-300 via-violet-500 to-cyan-400" />
        <div className="absolute -top-28 -right-28 w-80 h-80 bg-violet-500/15 blur-[110px] rounded-full pointer-events-none" />
        <div className="absolute -bottom-28 -left-24 w-72 h-72 bg-amber-500/10 blur-[110px] rounded-full pointer-events-none" />

        <div className="relative z-10 p-4 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-5 sm:gap-6">
          <div className="space-y-3 sm:space-y-3.5 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-violet-500/15 border border-violet-400/30 text-violet-300 text-[10px] sm:text-[11px] font-mono font-bold uppercase tracking-[0.12em] sm:tracking-[0.14em]">
              <Brain className="w-3.5 h-3.5 text-amber-400 shrink-0" />
              <span>TriviaLab Strategic Wager Arena</span>
            </div>

            <h1 className="text-2xl sm:text-4xl font-black text-white tracking-tight leading-tight">
              Stake Your <span className="text-violet-400">Conviction</span>. Command{' '}
              <span className="text-amber-400">10 Briefings</span>.
            </h1>

            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              Before each question drops, inspect only the <strong className="text-white">Category</strong> and{' '}
              <strong className="text-white">Theme Clue</strong>, then allocate a unique stake chip from{' '}
              <strong className="text-amber-300">1 to 10 points</strong> (each chip can only be spent once per match — max 55 pts). Type your answer under the clock with smart fuzzy grading.
            </p>

            {/* Telemetry Pill Strip */}
            <div className="flex flex-wrap gap-2 text-[11px] font-mono text-slate-300 pt-1">
              <span className="px-2.5 py-1 rounded-lg bg-slate-950/90 border border-slate-800">
                10 Rounds · Max 55 Pts
              </span>
              <span className="px-2.5 py-1 rounded-lg bg-slate-950/90 border border-slate-800">
                1–10 Single-Use Stakes
              </span>
              <span className="px-2.5 py-1 rounded-lg bg-slate-950/90 border border-slate-800">
                Fuzzy Free-Text Grading
              </span>
              <span className="px-2.5 py-1 rounded-lg bg-slate-950/90 border border-slate-800 text-amber-300">
                {TRIVIA_QUESTION_BANK.length} Curated Briefings · {TRIVIA_CATEGORIES.length} Domains
              </span>
            </div>
          </div>

          {/* TriviaLab Rank Standing Card */}
          <div className="shrink-0 w-full lg:w-72 rounded-2xl obsidian-inset p-4 sm:p-5 space-y-3">
            {user ? (
              <>
                <div className="flex items-center justify-between text-[10px] font-mono uppercase tracking-[0.16em] text-slate-400 font-bold">
                  <span>TriviaLab Standing</span>
                  <span className="text-amber-400">LVL {user.profile.accountLevel}</span>
                </div>
                <RankEmblem
                  tier={triviaRank.tier}
                  division={triviaRank.division}
                  scientistPoints={triviaRank.scientistPoints}
                  size="md"
                />
                {tierCfg && (
                  <div className="space-y-1.5">
                    <div className="flex justify-between text-[10px] font-mono text-slate-400">
                      <span>{triviaRank.tier === 'SCIENTIST' ? 'Scientist Points' : 'Rank EXP'}</span>
                      <span className="text-slate-200 font-bold">
                        {triviaRank.tier === 'SCIENTIST'
                          ? `${triviaRank.scientistPoints} SP`
                          : `${triviaRank.rankExp} / ${tierCfg.expPerDivision || 100}`}
                      </span>
                    </div>
                    <div className="h-1.5 rounded-full bg-slate-800 overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-violet-500 to-amber-400 rounded-full transition-all"
                        style={{
                          width: `${
                            triviaRank.tier === 'SCIENTIST'
                              ? 100
                              : Math.min(100, Math.round((triviaRank.rankExp / (tierCfg.expPerDivision || 100)) * 100))
                          }%`,
                        }}
                      />
                    </div>
                  </div>
                )}
              </>
            ) : (
              <div className="space-y-2.5">
                <span className="text-[11px] font-mono uppercase tracking-wider font-bold text-violet-300 block">
                  Executive Access Required
                </span>
                <button
                  onClick={() => onOpenAuth('login')}
                  className="w-full py-2.5 rounded-xl bg-gradient-to-r from-violet-500 to-amber-500 text-slate-950 font-black text-xs cursor-pointer"
                >
                  Sign In / Register
                </button>
                <button
                  onClick={() => loginAsGuest().catch(() => {})}
                  className="w-full py-2 rounded-xl border border-slate-700 text-slate-300 text-xs font-bold hover:border-slate-500 cursor-pointer"
                >
                  Instant Guest Pass
                </button>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* 4 Mode Launch Cards */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {/* CASUAL MATCHMAKING */}
        <div className="rounded-3xl obsidian-card hover:border-violet-400/50 p-6 flex flex-col justify-between gap-5 transition-all">
          <div className="space-y-3.5">
            <div className="flex items-center justify-between">
              <div className="w-12 h-12 rounded-2xl bg-violet-500/15 border border-violet-400/30 flex items-center justify-center text-violet-300">
                <Zap className="w-6 h-6" />
              </div>
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-mono font-bold bg-emerald-500/15 text-emerald-300 border border-emerald-500/25">
                2–8 Players · AI Fill
              </span>
            </div>

            <div>
              <h2 className="text-xl font-black text-white">Casual Matchmaking</h2>
              <p className="text-xs sm:text-sm text-slate-400 mt-1">
                Drop into a live 10-round wagering duel in Executive Mix or your favorite domain. Earn Account XP with zero rank risk.
              </p>
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] font-mono uppercase tracking-[0.14em] text-slate-400 font-bold flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5 text-violet-400" />
                <span>Domain Focus</span>
              </label>
              <select
                value={casualCategory}
                onChange={(e) => setCasualCategory(e.target.value as TriviaCategoryId)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs font-bold text-slate-100 outline-none focus:border-violet-400"
              >
                <option value="MIXED">Pinoy Executive Mix (All {TRIVIA_CATEGORIES.length} Domains)</option>
                {TRIVIA_CATEGORIES.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    [{cat.shortCode}] {cat.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <button
            onClick={handlePlayCasual}
            className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-violet-500 to-indigo-500 hover:from-violet-400 hover:to-indigo-400 text-white font-black text-sm flex items-center justify-center gap-2 shadow-glow transition-all cursor-pointer"
          >
            <Swords className="w-4 h-4" />
            <span>Find Casual Match</span>
          </button>
        </div>

        {/* RANKED ARENA */}
        <div className="rounded-3xl obsidian-card hover:border-amber-400/50 p-6 flex flex-col justify-between gap-5 transition-all">
          <div className="space-y-3.5">
            <div className="flex items-center justify-between">
              <div className="w-12 h-12 rounded-2xl bg-amber-500/15 border border-amber-400/30 flex items-center justify-center text-amber-300">
                <Crown className="w-6 h-6" />
              </div>
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-mono font-bold bg-amber-500/15 text-amber-300 border border-amber-500/25">
                Competitive Ladder
              </span>
            </div>

            <div>
              <h2 className="text-xl font-black text-white">Ranked Arena (Pinoy Mix)</h2>
              <p className="text-xs sm:text-sm text-slate-400 mt-1">
                MMR-matched 10-round showdown across all {TRIVIA_CATEGORIES.length} Philippine &amp; global domains. Out-wager rivals to climb from Nursery to Chief Scientist.
              </p>
            </div>

            <div className="p-3 rounded-xl bg-slate-950/90 border border-slate-800 text-xs flex items-start gap-2">
              {isRankedUnlocked ? (
                <>
                  <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  <span className="text-emerald-300 font-semibold">
                    Ranked Eligible! Your TriviaLab seasonal rank &amp; leaderboard update automatically.
                  </span>
                </>
              ) : (
                <>
                  <Info className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                  <span className="text-slate-300">
                    {!user?.emailVerified ? 'Sign in with a verified account. ' : ''}
                    {rankedMatchesNeeded > 0
                      ? `Complete ${rankedMatchesNeeded} Casual match${rankedMatchesNeeded > 1 ? 'es' : ''} to unlock Ranked.`
                      : 'Sign in to compete on the Ranked TriviaLab ladder.'}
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
                ? 'bg-gradient-to-r from-amber-400 to-orange-500 hover:from-amber-300 hover:to-orange-400 text-slate-950 shadow-lg cursor-pointer'
                : 'bg-slate-800 text-slate-500 cursor-not-allowed'
            }`}
          >
            {user && !isRankedUnlocked ? <Lock className="w-4 h-4" /> : <Flame className="w-4 h-4" />}
            <span>{user && !isRankedUnlocked ? 'Ranked Locked' : 'Enter Ranked Queue'}</span>
          </button>
        </div>

        {/* PRIVATE ROOM */}
        <div className="rounded-3xl obsidian-card hover:border-cyan-400/50 p-6 flex flex-col justify-between gap-5 transition-all">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="w-12 h-12 rounded-2xl bg-cyan-500/15 border border-cyan-400/30 flex items-center justify-center text-cyan-300">
                <KeyRound className="w-6 h-6" />
              </div>
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-mono font-bold bg-cyan-500/15 text-cyan-300 border border-cyan-500/25">
                Voice · Chat · Custom Clocks
              </span>
            </div>

            <div>
              <h2 className="text-xl font-black text-white">Private Room (2–8 Players)</h2>
              <p className="text-xs sm:text-sm text-slate-400 mt-1">
                Host a custom code briefing room with selectable domains, difficulty profiles, custom stake &amp; answer timers, AI Scholars, live chat, and Open Mic voice.
              </p>
            </div>
          </div>

          <button
            onClick={handlePrivate}
            className="w-full py-3.5 rounded-2xl bg-slate-800 hover:bg-cyan-500 text-cyan-200 hover:text-slate-950 border border-cyan-500/35 font-black text-sm flex items-center justify-center gap-2 transition-all cursor-pointer"
          >
            <Users className="w-4 h-4" />
            <span>Host or Join Private Room</span>
          </button>
        </div>

        {/* SOLO PRACTICE */}
        <div className="rounded-3xl obsidian-card hover:border-emerald-400/50 p-6 flex flex-col justify-between gap-5 transition-all">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="w-12 h-12 rounded-2xl bg-emerald-500/15 border border-emerald-400/30 flex items-center justify-center text-emerald-300">
                <Dumbbell className="w-6 h-6" />
              </div>
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-mono font-bold bg-emerald-500/15 text-emerald-300 border border-emerald-500/25">
                Instant · Offline Ready
              </span>
            </div>

            <div>
              <h2 className="text-xl font-black text-white">Solo &amp; AI Practice Lab</h2>
              <p className="text-xs sm:text-sm text-slate-400 mt-1">
                Sharpen your 1–10 wagering discipline in Pure Solo Score Chase (target 55/55) or duel 2 AI Scholars across any of the {TRIVIA_CATEGORIES.length} domains at your own debrief pace.
              </p>
            </div>
          </div>

          <button
            onClick={() => onOpenPractice('MIXED')}
            className="w-full py-3.5 rounded-2xl bg-slate-800 hover:bg-emerald-500 text-emerald-300 hover:text-slate-950 border border-emerald-500/35 font-black text-sm flex items-center justify-center gap-2 transition-all cursor-pointer"
          >
            <Bot className="w-4 h-4" />
            <span>Launch Practice Lab</span>
          </button>
        </div>
      </section>

      {/* Curated Domain Executive Index (Click any domain to jump straight into Practice) */}
      <section className="rounded-3xl obsidian-panel p-5 sm:p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <span className="text-[10px] font-mono uppercase tracking-[0.18em] text-amber-400 font-bold block">
              Curated Intelligence Bank
            </span>
            <h3 className="text-base sm:text-lg font-black text-white">
              {TRIVIA_CATEGORIES.length} Curated Domains · Click Any Domain to Practice Instantly
            </h3>
          </div>
          <span className="text-[11px] font-mono text-slate-400 flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-violet-400" />
            {Math.floor(TRIVIA_QUESTION_BANK.length / TRIVIA_CATEGORIES.length)} verified briefings per domain ({TRIVIA_QUESTION_BANK.length} total)
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2.5">
          {TRIVIA_CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              onClick={() => onOpenPractice(cat.id)}
              className="group text-left rounded-2xl bg-slate-950/80 hover:bg-slate-900 border border-slate-800/90 hover:border-violet-400/50 p-3.5 transition-all cursor-pointer"
            >
              <div className="flex items-center justify-between gap-2 mb-1">
                <span className="text-[10px] font-mono font-black tracking-widest px-2 py-0.5 rounded bg-violet-500/15 text-violet-300 border border-violet-500/25">
                  {cat.shortCode}
                </span>
                <span className="text-[10px] font-mono text-slate-500 group-hover:text-amber-300 transition-colors">
                  Practice →
                </span>
              </div>
              <div className="font-bold text-xs sm:text-sm text-white group-hover:text-violet-200 transition-colors">
                {cat.label}
              </div>
              <p className="text-[11px] text-slate-500 line-clamp-2 mt-0.5 leading-snug">
                {cat.description}
              </p>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
};
