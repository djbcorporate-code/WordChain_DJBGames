import {
  CHESS_CLOCK_PRESETS_SEC,
  CHESS_DEFAULT_CLOCK_SEC,
  CHESS_VARIANT_LABELS,
  ChessVariant,
  RANK_TIER_CONFIGS,
} from '@wordchain/shared';
import {
  Bot,
  Clock,
  Crown,
  Dumbbell,
  Flame,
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
import { useChessGame } from '../context/ChessGameContext.js';

interface ChessDashboardProps {
  onOpenAuth: (tab?: 'login' | 'register') => void;
  onOpenPrivateModal: () => void;
  onOpenPractice: () => void;
}

const VARIANT_CARDS: { value: ChessVariant; short: string; players: string; desc: string }[] = [
  { value: '2P', short: '2P Classic', players: '8×8 Board', desc: 'White vs Black' },
  { value: '3P', short: '3P Hex', players: '96-Cell Hex', desc: 'White · Black · Red' },
  { value: '4P', short: '4P Cross', players: '14×14 Cross', desc: '4 Kingdoms' },
];

export const ChessDashboard: React.FC<ChessDashboardProps> = ({
  onOpenAuth,
  onOpenPrivateModal,
  onOpenPractice,
}) => {
  const { user, loginAsGuest } = useAuth();
  const { joinQueue } = useChessGame();
  const [casualVariant, setCasualVariant] = useState<ChessVariant>('2P');
  const [casualClockSec, setCasualClockSec] = useState<number>(CHESS_DEFAULT_CLOCK_SEC);
  const [rankedVariant, setRankedVariant] = useState<ChessVariant>('2P');

  const chessRank = user?.gameRanks?.CHESS || {
    tier: 'NURSERY' as const,
    division: 3,
    rankExp: 0,
    scientistPoints: 0,
    hiddenMmr: 1000,
  };

  const tierCfg = RANK_TIER_CONFIGS[chessRank.tier];
  const matchesPlayed = user?.profile?.totalMatches || 0;
  const rankedMatchesNeeded = Math.max(0, 3 - matchesPlayed);
  const isRankedUnlocked = !!user?.emailVerified && rankedMatchesNeeded === 0;

  const handlePlayCasual = () => {
    if (!user) {
      onOpenAuth('login');
      return;
    }
    joinQueue('CASUAL', casualVariant, casualClockSec);
  };

  const handlePlayRanked = () => {
    if (!user) {
      onOpenAuth('login');
      return;
    }
    joinQueue('RANKED', rankedVariant, CHESS_DEFAULT_CLOCK_SEC);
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
        <div className="h-[2px] w-full bg-gradient-to-r from-emerald-400 via-teal-400 to-cyan-400" />
        <div className="absolute -top-24 -right-24 w-80 h-80 bg-emerald-500/12 blur-[110px] rounded-full pointer-events-none" />

        <div className="relative z-10 p-4 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-5 sm:gap-6">
          <div className="space-y-3 sm:space-y-3.5 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/12 border border-emerald-400/30 text-emerald-300 text-[10px] font-mono font-bold uppercase tracking-[0.14em] sm:tracking-[0.16em]">
              <Crown className="w-3.5 h-3.5 shrink-0" />
              <span>Arena 03 · Sovereign Chess (2P / 3P / 4P)</span>
            </div>

            <h1 className="font-display text-2xl sm:text-4xl font-bold text-white tracking-tight leading-tight">
              Classic <span className="text-emerald-400">8×8</span>,{' '}
              <span className="text-cyan-300">3P Hex</span> &amp;{' '}
              <span className="text-amber-300">4P Cross</span> Strategy.
            </h1>

            <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
              Play classic 1v1 Chess or command 2 to 3 simultaneous fronts on geometric 3-Player Hexagonal and 14×14 Four-Player Cross boards with live chess clocks in Last King Standing.
            </p>

            <div className="flex flex-wrap gap-2 text-[10px] font-mono text-slate-300 pt-1">
              <span className="px-2.5 py-1 rounded-lg obsidian-inset">2P · 3P Hex · 4P Cross</span>
              <span className="px-2.5 py-1 rounded-lg obsidian-inset">Last King Standing</span>
              <span className="px-2.5 py-1 rounded-lg obsidian-inset">Live Chess Clocks</span>
              <span className="px-2.5 py-1 rounded-lg obsidian-inset">Castling &amp; En Passant</span>
            </div>
          </div>

          {/* Chess Standing Card */}
          <div className="shrink-0 w-full lg:w-72 rounded-2xl obsidian-inset p-4 sm:p-5 space-y-3">
            {user ? (
              <>
                <div className="flex items-center justify-between text-[10px] font-mono uppercase tracking-[0.16em] text-slate-400 font-bold">
                  <span>Chess Standing</span>
                  <span className="text-emerald-300">LVL {user.profile.accountLevel}</span>
                </div>
                <RankEmblem
                  tier={chessRank.tier}
                  division={chessRank.division}
                  scientistPoints={chessRank.scientistPoints}
                  size="md"
                />
                {tierCfg && (
                  <div className="space-y-1.5">
                    <div className="flex justify-between text-[10px] font-mono text-slate-400">
                      <span>{chessRank.tier === 'SCIENTIST' ? 'Scientist Points' : 'Rank EXP'}</span>
                      <span className="text-slate-200 font-bold">
                        {chessRank.tier === 'SCIENTIST'
                          ? `${chessRank.scientistPoints} SP`
                          : `${chessRank.rankExp} / ${tierCfg.expPerDivision || 100}`}
                      </span>
                    </div>
                    <div className="h-1.5 rounded-full bg-white/[0.08] overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-emerald-400 to-cyan-400 rounded-full transition-all"
                        style={{
                          width: `${
                            chessRank.tier === 'SCIENTIST'
                              ? 100
                              : Math.min(100, Math.round((chessRank.rankExp / (tierCfg.expPerDivision || 100)) * 100))
                          }%`,
                        }}
                      />
                    </div>
                  </div>
                )}
              </>
            ) : (
              <div className="space-y-2.5">
                <span className="text-[10px] font-mono uppercase tracking-[0.16em] font-bold text-emerald-300 block">
                  Executive Access
                </span>
                <button
                  onClick={() => onOpenAuth('login')}
                  className="w-full py-2.5 rounded-xl bg-gradient-to-r from-emerald-400 to-cyan-400 text-slate-950 font-black text-xs cursor-pointer"
                >
                  Sign In / Register
                </button>
                <button
                  onClick={() => loginAsGuest().catch(() => {})}
                  className="w-full py-2 rounded-xl border border-white/[0.12] hover:border-emerald-400/50 text-slate-300 text-xs font-bold cursor-pointer"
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
        <div className="obsidian-card hover:border-emerald-400/45 rounded-3xl p-6 flex flex-col justify-between gap-5 transition-all">
          <div className="space-y-3.5">
            <div className="flex items-center justify-between">
              <div className="w-11 h-11 rounded-2xl bg-emerald-500/12 border border-emerald-400/30 flex items-center justify-center text-emerald-300">
                <Zap className="w-5 h-5" />
              </div>
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold uppercase tracking-wider bg-emerald-500/12 text-emerald-300 border border-emerald-500/25">
                2P · 3P · 4P · Bot Fill
              </span>
            </div>

            <div>
              <h2 className="text-xl font-display font-bold text-white">Casual Matchmaking</h2>
              <p className="text-xs sm:text-sm text-slate-400 mt-1">
                Pick your board geometry and clock control. Automatically backfills with Chess AI bots if solo.
              </p>
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] font-mono uppercase tracking-[0.14em] text-slate-400 font-bold block">
                Board &amp; Player Count
              </label>
              <div className="grid grid-cols-3 gap-2">
                {VARIANT_CARDS.map((v) => (
                  <button
                    key={v.value}
                    type="button"
                    onClick={() => setCasualVariant(v.value)}
                    className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                      casualVariant === v.value
                        ? 'bg-emerald-500/15 border-emerald-400 text-emerald-200'
                        : 'obsidian-inset text-slate-400 hover:text-white'
                    }`}
                  >
                    <div className="text-xs font-black">{v.short}</div>
                    <div className="text-[10px] font-mono opacity-80">{v.players}</div>
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] font-mono uppercase tracking-[0.14em] text-slate-400 font-bold flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-cyan-400" />
                <span>Chess Clock per Player</span>
              </label>
              <div className="grid grid-cols-3 gap-2">
                {CHESS_CLOCK_PRESETS_SEC.map((sec) => (
                  <button
                    key={sec}
                    type="button"
                    onClick={() => setCasualClockSec(sec)}
                    className={`py-2 rounded-xl border font-mono text-xs font-bold transition-all cursor-pointer ${
                      casualClockSec === sec
                        ? 'bg-cyan-500/15 border-cyan-400 text-cyan-200'
                        : 'obsidian-inset text-slate-400 hover:text-white'
                    }`}
                  >
                    {sec / 60} min
                  </button>
                ))}
              </div>
            </div>
          </div>

          <button
            onClick={handlePlayCasual}
            className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-emerald-400 to-cyan-400 hover:from-emerald-300 hover:to-cyan-300 text-slate-950 font-black text-sm flex items-center justify-center gap-2 shadow-glowEmerald transition-all cursor-pointer"
          >
            <Swords className="w-4 h-4" />
            <span>Find Casual {CHESS_VARIANT_LABELS[casualVariant].split(' ')[0]} Match</span>
          </button>
        </div>

        {/* RANKED ARENA */}
        <div className="obsidian-card hover:border-amber-400/45 rounded-3xl p-6 flex flex-col justify-between gap-5 transition-all">
          <div className="space-y-3.5">
            <div className="flex items-center justify-between">
              <div className="w-11 h-11 rounded-2xl bg-amber-400/12 border border-amber-400/30 flex items-center justify-center text-amber-300">
                <Crown className="w-5 h-5" />
              </div>
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold uppercase tracking-wider bg-amber-400/12 text-amber-300 border border-amber-400/25">
                Competitive · 5m + 3s
              </span>
            </div>

            <div>
              <h2 className="text-xl font-display font-bold text-white">Ranked Arena</h2>
              <p className="text-xs sm:text-sm text-slate-400 mt-1">
                Compete in Ranked across 2P Classic, 3P Hex, or 4P Cross to climb the Sovereign Chess ladder.
              </p>
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] font-mono uppercase tracking-[0.14em] text-slate-400 font-bold block">
                Ranked Format
              </label>
              <div className="grid grid-cols-3 gap-2">
                {VARIANT_CARDS.map((v) => (
                  <button
                    key={v.value}
                    type="button"
                    onClick={() => setRankedVariant(v.value)}
                    className={`p-2 rounded-xl border text-left transition-all cursor-pointer ${
                      rankedVariant === v.value
                        ? 'bg-amber-400/15 border-amber-400 text-amber-200'
                        : 'obsidian-inset text-slate-400 hover:text-white'
                    }`}
                  >
                    <div className="text-xs font-black">{v.short}</div>
                    <div className="text-[10px] font-mono opacity-80">{v.players}</div>
                  </button>
                ))}
              </div>
            </div>

            <div className="p-3 rounded-xl obsidian-inset text-xs flex items-start gap-2">
              {isRankedUnlocked ? (
                <>
                  <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  <span className="text-emerald-300 font-semibold">
                    Ranked Eligible! Your Chess standings update automatically every match.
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
                ? 'bg-gradient-to-r from-amber-300 via-amber-400 to-yellow-500 hover:from-amber-200 hover:to-amber-400 text-slate-950 shadow-glowGold cursor-pointer'
                : 'bg-white/[0.04] text-slate-500 border border-white/[0.06] cursor-not-allowed'
            }`}
          >
            {user && !isRankedUnlocked ? <Lock className="w-4 h-4" /> : <Flame className="w-4 h-4" />}
            <span>{user && !isRankedUnlocked ? 'Ranked Locked' : `Enter Ranked ${rankedVariant} Queue`}</span>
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
              <h2 className="text-xl font-display font-bold text-white">Private Room (2, 3, or 4 Players)</h2>
              <p className="text-xs sm:text-sm text-slate-400 mt-1">
                Create a custom room code for friends on 2P Classic, 3P Hex, or 4P Cross with configurable clock &amp; increment, AI bot fill, live chat, and Open Mic voice.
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
        <div className="obsidian-card hover:border-cyan-400/45 rounded-3xl p-6 flex flex-col justify-between gap-5 transition-all">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="w-11 h-11 rounded-2xl bg-cyan-500/12 border border-cyan-400/30 flex items-center justify-center text-cyan-300">
                <Dumbbell className="w-5 h-5" />
              </div>
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold uppercase tracking-wider bg-cyan-500/12 text-cyan-300 border border-cyan-500/25">
                Offline Training
              </span>
            </div>

            <div>
              <h2 className="text-xl font-display font-bold text-white">Practice Simulator (vs AI Bots)</h2>
              <p className="text-xs sm:text-sm text-slate-400 mt-1">
                Explore 3-Player Hex diagonal forks and 4-Player Cross tactics offline against AI opponents at any board size.
              </p>
            </div>
          </div>

          <button
            onClick={onOpenPractice}
            className="w-full py-3.5 rounded-2xl bg-white/[0.06] hover:bg-cyan-400 text-cyan-300 hover:text-slate-950 border border-cyan-400/30 font-bold text-sm flex items-center justify-center gap-2 transition-all cursor-pointer"
          >
            <Bot className="w-4 h-4" />
            <span>Launch Chess Practice Arena</span>
          </button>
        </div>
      </div>
    </div>
  );
};
