import { GameLanguage, RANK_TIER_CONFIGS } from '@wordchain/shared';
import {
  ArrowRight,
  Bot,
  Flame,
  Gamepad2,
  Globe,
  KeyRound,
  Lock,
  Shield,
  ShieldCheck,
  Swords,
  Users,
  Zap,
} from 'lucide-react';
import React, { useState } from 'react';
import { RankEmblem } from '../components/RankEmblem.js';
import { useAuth } from '../context/AuthContext.js';
import { useGame } from '../context/GameContext.js';

interface DashboardProps {
  onOpenAuth: (initialTab: 'login' | 'register' | 'verify') => void;
  onStartPractice: () => void;
  onOpenPrivateRoom: () => void;
}

const LANGUAGE_OPTIONS: { id: GameLanguage; flag: string; short: string; label: string }[] = [
  { id: 'ENGLISH', flag: '🇬🇧', short: 'EN', label: 'English (Global)' },
  { id: 'TAGALOG', flag: '🇵🇭', short: 'TL', label: 'Tagalog (Filipino)' },
  { id: 'BISAYA', flag: '🇵🇭', short: 'BS', label: 'Bisaya (Cebuano)' },
  { id: 'MIXED', flag: '🌐', short: 'MIX', label: 'Mixed (3 Languages)' },
];

export const Dashboard: React.FC<DashboardProps> = ({
  onOpenAuth,
  onStartPractice,
  onOpenPrivateRoom,
}) => {
  const { user, loginAsGuest } = useAuth();
  const { joinQueue } = useGame();
  const [casualLanguage, setCasualLanguage] = useState<GameLanguage>('MIXED');
  const [rankedLanguage, setRankedLanguage] = useState<GameLanguage>('ENGLISH');

  const wordRank = user?.gameRanks?.WORDCHAIN || user?.currentRank;
  const rankTierConfig = wordRank ? RANK_TIER_CONFIGS[wordRank.tier] : null;
  const casualMatchesPlayed = user?.profile.totalMatches ?? 0;
  const isRankedUnlocked = casualMatchesPlayed >= 5;

  const getLangLabel = (lang: GameLanguage) =>
    LANGUAGE_OPTIONS.find((l) => l.id === lang)?.label || lang;

  return (
    <div className="w-full min-w-0 max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-4 sm:py-8 space-y-5 sm:space-y-6 animate-fadeIn">
      {/* Executive Obsidian Hero */}
      <section className="relative overflow-hidden rounded-3xl obsidian-panel bg-obsidian-grid">
        <div className="h-[2px] w-full bg-gradient-to-r from-cyan-400 via-sky-400 to-indigo-500" />
        <div className="absolute -top-24 -right-24 w-80 h-80 bg-cyan-500/12 blur-[110px] rounded-full pointer-events-none" />

        <div className="relative z-10 p-4 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-5 sm:gap-6">
          <div className="space-y-3.5 max-w-2xl">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-mono font-bold uppercase tracking-[0.16em] bg-cyan-500/12 text-cyan-300 border border-cyan-400/30">
                <Swords className="w-3.5 h-3.5" />
                Arena 01 · WordChain Survival
              </span>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-mono font-bold uppercase tracking-wider bg-amber-400/10 text-amber-300 border border-amber-400/25">
                <Flame className="w-3 h-3" /> Season 1 Active
              </span>
            </div>

            <h1 className="font-display text-3xl sm:text-4xl font-bold text-white tracking-tight leading-tight">
              {user ? (
                <>
                  Command the Lexicon, <span className="text-cyan-300">{user.displayName || user.username}</span>.
                </>
              ) : (
                <>
                  Master the <span className="text-cyan-300">WordChain</span> Survival Arena.
                </>
              )}
            </h1>

            <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
              Chain verified vocabulary starting with the previous word&apos;s final letter under accelerating turn clocks. Deploy 4 tactical arena skills across English, Tagalog, Bisaya, or Mixed dictionaries.
            </p>

            <div className="flex flex-wrap gap-2 text-[10px] font-mono text-slate-300 pt-1">
              <span className="px-2.5 py-1 rounded-lg obsidian-inset">761K+ Verified Words</span>
              <span className="px-2.5 py-1 rounded-lg obsidian-inset">4 Tactical Skills</span>
              <span className="px-2.5 py-1 rounded-lg obsidian-inset">15s → 8s Dynamic Clock</span>
              <span className="px-2.5 py-1 rounded-lg obsidian-inset">3 Lives · Elimination</span>
            </div>
          </div>

          {/* WordChain Standing Card */}
          <div className="shrink-0 w-full lg:w-72 rounded-2xl obsidian-inset p-4 sm:p-5 space-y-3">
            {user && wordRank ? (
              <>
                <div className="flex items-center justify-between text-[10px] font-mono uppercase tracking-[0.16em] text-slate-400 font-bold">
                  <span>WordChain Standing</span>
                  <span className="text-cyan-300">MMR {wordRank.hiddenMmr}</span>
                </div>
                <RankEmblem
                  tier={wordRank.tier}
                  division={wordRank.division}
                  scientistPoints={wordRank.scientistPoints}
                  size="md"
                />
                {wordRank.tier !== 'SCIENTIST' && rankTierConfig && (
                  <div className="space-y-1.5 pt-1">
                    <div className="flex justify-between text-[10px] font-mono text-slate-400">
                      <span>Rank EXP</span>
                      <span className="text-slate-200 font-bold">
                        {wordRank.rankExp} / {rankTierConfig.expPerDivision}
                      </span>
                    </div>
                    <div className="h-1.5 rounded-full bg-white/[0.08] overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-cyan-400 to-indigo-400 rounded-full transition-all"
                        style={{
                          width: `${Math.min(100, (wordRank.rankExp / rankTierConfig.expPerDivision) * 100)}%`,
                        }}
                      />
                    </div>
                    {rankTierConfig.demotionProtected && (
                      <div className="flex items-center gap-1 text-[10px] font-mono text-sky-400">
                        <Shield className="w-3 h-3" /> Demotion Protected Tier
                      </div>
                    )}
                  </div>
                )}
              </>
            ) : (
              <div className="space-y-2.5">
                <span className="text-[10px] font-mono uppercase tracking-[0.16em] font-bold text-cyan-300 block">
                  Executive Access
                </span>
                <button
                  onClick={() => onOpenAuth('register')}
                  className="w-full py-2.5 rounded-xl bg-gradient-to-r from-amber-300 to-yellow-500 text-slate-950 font-black text-xs cursor-pointer shadow-glowGold"
                >
                  Create Account
                </button>
                <button
                  onClick={() => loginAsGuest().catch(() => {})}
                  className="w-full py-2 rounded-xl border border-white/[0.12] hover:border-cyan-400/50 text-slate-300 text-xs font-bold cursor-pointer"
                >
                  Instant Guest Pass
                </button>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* 4 Mode Cards (2x2 Balanced Executive Grid) */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {/* CASUAL ARENA */}
        <div className="rounded-3xl obsidian-card hover:border-cyan-400/45 p-6 flex flex-col justify-between gap-5 transition-all">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="w-11 h-11 rounded-2xl bg-cyan-500/12 border border-cyan-400/30 flex items-center justify-center text-cyan-300">
                <Users className="w-5 h-5" />
              </div>
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold uppercase tracking-wider bg-cyan-500/12 text-cyan-300 border border-cyan-400/25">
                2–4 Players · XP Enabled
              </span>
            </div>

            <div>
              <h2 className="text-xl font-display font-bold text-white">Casual Matchmaking</h2>
              <p className="text-xs sm:text-sm text-slate-400 mt-1">
                Fast public matchmaking with automatic AI Scholar fill. Earn permanent Account XP with zero rank risk.
              </p>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between text-[10px] font-mono uppercase tracking-wider">
                <span className="text-slate-400 flex items-center gap-1 font-bold">
                  <Globe className="w-3.5 h-3.5 text-cyan-400" /> Dictionary
                </span>
                <span className="text-cyan-300 font-bold">{getLangLabel(casualLanguage)}</span>
              </div>
              <div className="grid grid-cols-4 gap-1.5 p-1 rounded-xl obsidian-inset">
                {LANGUAGE_OPTIONS.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setCasualLanguage(opt.id)}
                    className={`py-2 rounded-lg text-xs font-mono font-bold transition-all cursor-pointer ${
                      casualLanguage === opt.id
                        ? 'bg-cyan-500/20 text-cyan-200 border border-cyan-400/40'
                        : 'text-slate-400 hover:text-white border border-transparent'
                    }`}
                  >
                    {opt.flag} {opt.short}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <button
            onClick={() => (!user ? onOpenAuth('login') : joinQueue('CASUAL', casualLanguage))}
            className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-cyan-400 to-sky-500 hover:from-cyan-300 hover:to-sky-400 text-slate-950 font-black text-sm flex items-center justify-center gap-2 transition-all cursor-pointer"
          >
            <span>{user ? 'Enter Casual Queue' : 'Sign In to Play'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        {/* RANKED ARENA */}
        <div className="rounded-3xl obsidian-card hover:border-amber-400/45 p-6 flex flex-col justify-between gap-5 transition-all">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="w-11 h-11 rounded-2xl bg-amber-400/12 border border-amber-400/30 flex items-center justify-center text-amber-300">
                <Swords className="w-5 h-5" />
              </div>
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold uppercase tracking-wider bg-amber-400/12 text-amber-300 border border-amber-400/25">
                Competitive Ladder
              </span>
            </div>

            <div>
              <h2 className="text-xl font-display font-bold text-white">Competitive Ranked</h2>
              <p className="text-xs sm:text-sm text-slate-400 mt-1">
                Battle for Rank EXP and Scientist Points across 2–4 player MMR lobbies with strict turn acceleration.
              </p>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between text-[10px] font-mono uppercase tracking-wider">
                <span className="text-slate-400 flex items-center gap-1 font-bold">
                  <Globe className="w-3.5 h-3.5 text-amber-400" /> Dictionary
                </span>
                <span className="text-amber-300 font-bold">{getLangLabel(rankedLanguage)}</span>
              </div>
              <div className="grid grid-cols-4 gap-1.5 p-1 rounded-xl obsidian-inset">
                {LANGUAGE_OPTIONS.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setRankedLanguage(opt.id)}
                    className={`py-2 rounded-lg text-xs font-mono font-bold transition-all cursor-pointer ${
                      rankedLanguage === opt.id
                        ? 'bg-amber-400/20 text-amber-200 border border-amber-400/40'
                        : 'text-slate-400 hover:text-white border border-transparent'
                    }`}
                  >
                    {opt.flag} {opt.short}
                  </button>
                ))}
              </div>
            </div>

            <div className="p-3 rounded-xl obsidian-inset text-xs flex items-center justify-between">
              <span className="text-slate-400 flex items-center gap-1.5">
                {isRankedUnlocked ? (
                  <ShieldCheck className="w-4 h-4 text-emerald-400" />
                ) : (
                  <Lock className="w-3.5 h-3.5 text-amber-400" />
                )}
                <span>Casual Requirement</span>
              </span>
              <span
                className={`font-mono font-bold ${
                  isRankedUnlocked ? 'text-emerald-400' : 'text-amber-300'
                }`}
              >
                {casualMatchesPlayed} / 5 Matches
              </span>
            </div>
          </div>

          <button
            disabled={!!user && !isRankedUnlocked}
            onClick={() => (!user ? onOpenAuth('login') : joinQueue('RANKED', rankedLanguage))}
            className={`w-full py-3.5 rounded-2xl font-black text-sm flex items-center justify-center gap-2 transition-all ${
              !user || isRankedUnlocked
                ? 'bg-gradient-to-r from-amber-300 via-amber-400 to-yellow-500 hover:from-amber-200 hover:to-amber-400 text-slate-950 shadow-glowGold cursor-pointer'
                : 'bg-white/[0.04] text-slate-500 border border-white/[0.06] cursor-not-allowed'
            }`}
          >
            {user && !isRankedUnlocked ? <Lock className="w-4 h-4" /> : <Flame className="w-4 h-4" />}
            <span>
              {user
                ? isRankedUnlocked
                  ? `Queue Ranked (${rankedLanguage})`
                  : `Complete ${Math.max(0, 5 - casualMatchesPlayed)} More Casual`
                : 'Sign In for Ranked'}
            </span>
          </button>
        </div>

        {/* PRIVATE ROOM */}
        <div className="rounded-3xl obsidian-card hover:border-violet-400/45 p-6 flex flex-col justify-between gap-5 transition-all">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="w-11 h-11 rounded-2xl bg-violet-500/12 border border-violet-400/30 flex items-center justify-center text-violet-300">
                <KeyRound className="w-5 h-5" />
              </div>
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold uppercase tracking-wider bg-violet-500/12 text-violet-300 border border-violet-400/25">
                2–8 Players · Voice &amp; Chat
              </span>
            </div>

            <div>
              <h2 className="text-xl font-display font-bold text-white">Private Custom Room</h2>
              <p className="text-xs sm:text-sm text-slate-400 mt-1">
                Host a 6-character code room with custom turn timers (5s–30s), language rules, AI Scholars, Host Kick, and Open Mic voice.
              </p>
            </div>
          </div>

          <button
            onClick={() => (!user ? onOpenAuth('login') : onOpenPrivateRoom())}
            className="w-full py-3.5 rounded-2xl bg-white/[0.06] hover:bg-violet-500 text-violet-200 hover:text-white border border-violet-400/30 font-bold text-sm flex items-center justify-center gap-2 transition-all cursor-pointer"
          >
            <Zap className="w-4 h-4" />
            <span>{user ? 'Host or Join Private Room' : 'Sign In to Host'}</span>
          </button>
        </div>

        {/* LIVE PRACTICE */}
        <div className="rounded-3xl obsidian-card hover:border-emerald-400/45 p-6 flex flex-col justify-between gap-5 transition-all">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="w-11 h-11 rounded-2xl bg-emerald-500/12 border border-emerald-400/30 flex items-center justify-center text-emerald-300">
                <Gamepad2 className="w-5 h-5" />
              </div>
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold uppercase tracking-wider bg-emerald-500/12 text-emerald-300 border border-emerald-400/25">
                Instant Solo Training
              </span>
            </div>

            <div>
              <h2 className="text-xl font-display font-bold text-white">Live Practice Simulator</h2>
              <p className="text-xs sm:text-sm text-slate-400 mt-1">
                Warm up your vocabulary chain speed and tactical skill timing offline against responsive AI bots with zero pressure.
              </p>
            </div>
          </div>

          <button
            onClick={onStartPractice}
            className="w-full py-3.5 rounded-2xl bg-white/[0.06] hover:bg-emerald-400 text-emerald-300 hover:text-slate-950 border border-emerald-400/30 font-bold text-sm flex items-center justify-center gap-2 transition-all cursor-pointer"
          >
            <Bot className="w-4 h-4" />
            <span>Launch Practice Arena</span>
          </button>
        </div>
      </section>
    </div>
  );
};
