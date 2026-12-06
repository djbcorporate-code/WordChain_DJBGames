import { AcademicRankTier, GameType } from '@wordchain/shared';
import {
  Brain,
  Calculator,
  ChevronLeft,
  ChevronRight,
  Crown,
  Flame,
  Loader2,
  Medal,
  Music,
  ShieldBan,
  Swords,
  Trophy,
  Users,
  X,
  Zap,
} from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { api } from '../../services/api.js';
import { RankEmblem } from '../RankEmblem.js';

interface LeaderboardEntry {
  rank: number;
  userId: string;
  username: string;
  avatarId: string;
  accountLevel: number;
  tier: AcademicRankTier;
  division: number;
  rankExp: number;
  scientistPoints: number;
  totalMatches: number;
  totalWins: number;
  winRate: number;
}

interface LeaderboardModalProps {
  isOpen: boolean;
  defaultGameType?: GameType;
  onClose: () => void;
  onSelectScholar?: (username: string) => void;
}

export const LeaderboardModal: React.FC<LeaderboardModalProps> = ({
  isOpen,
  defaultGameType = 'WORDCHAIN',
  onClose,
  onSelectScholar,
}) => {
  const [gameType, setGameType] = useState<GameType>(defaultGameType);
  const [activeTab, setActiveTab] = useState<'SEASONAL' | 'LIFETIME_WINS' | 'ACCOUNT_LEVEL'>('SEASONAL');
  const [entries, setEntries] = useState<LeaderboardEntry[]>([]);
  const [page, setPage] = useState<number>(1);
  const [totalPages, setTotalPages] = useState<number>(1);
  const [seasonName, setSeasonName] = useState<string>('Season 1 Active');
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    if (isOpen) {
      setGameType(defaultGameType);
      setPage(1);
    }
  }, [isOpen, defaultGameType]);

  useEffect(() => {
    if (!isOpen) return;

    let isMounted = true;
    setLoading(true);

    api.leaderboards
      .get(activeTab, page, 15, gameType)
      .then((res) => {
        if (!isMounted) return;
        setEntries(res.entries);
        setTotalPages(res.totalPages);
        if (res.season?.name) {
          setSeasonName(res.season.name);
        }
      })
      .catch((err) => {
        console.error('Failed to load leaderboards:', err);
      })
      .finally(() => {
        if (isMounted) setLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [isOpen, activeTab, page, gameType]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2.5 sm:p-6 bg-[#03050A]/85 backdrop-blur-xl animate-fadeIn">
      <div className="relative w-full max-w-4xl max-h-[92dvh] obsidian-panel rounded-3xl p-4 sm:p-8 shadow-obsidian flex flex-col space-y-3.5 sm:space-y-5 overflow-hidden">
        <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-amber-300 via-violet-500 to-cyan-400" />
        {/* Glow background */}
        <div className="absolute top-0 right-0 -mt-16 -mr-16 w-80 h-80 bg-amber-400/10 rounded-full blur-3xl pointer-events-none" />

        {/* Modal Header */}
        <div className="flex items-start justify-between gap-2 border-b border-white/[0.08] pb-3 sm:pb-4">
          <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
            <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-2xl bg-gradient-to-tr from-amber-300 to-yellow-500 flex items-center justify-center shadow-glowGold shrink-0">
              <Trophy className="w-5 h-5 text-slate-950 fill-current" />
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                <h2 className="text-lg sm:text-2xl font-display font-bold text-white leading-tight">Global Leaderboards</h2>
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-mono font-bold uppercase tracking-wider bg-amber-400/15 text-amber-300 border border-amber-400/30">
                  <Flame className="w-3 h-3 animate-pulse" /> {seasonName}
                </span>
              </div>
              <p className="text-[11px] sm:text-xs text-slate-400 hidden sm:block">
                Top contenders across all 11 Academic Tiers &amp; 6 Ranked Ladders
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-white/[0.08] transition-all cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Game Filter Bar */}
        <div className="flex sm:grid sm:grid-cols-6 gap-1.5 sm:gap-2 overflow-x-auto no-scrollbar obsidian-inset p-1.5 rounded-2xl text-xs font-bold">
          <button
            onClick={() => {
              setGameType('WORDCHAIN');
              setPage(1);
            }}
            className={`py-2 px-3 sm:px-2 shrink-0 rounded-xl flex items-center justify-center gap-1.5 transition-all cursor-pointer whitespace-nowrap ${
              gameType === 'WORDCHAIN'
                ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-400/40'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Swords className="w-3.5 h-3.5" />
            <span>WordChain</span>
          </button>
          <button
            onClick={() => {
              setGameType('MATHRACE');
              setPage(1);
            }}
            className={`py-2 px-3 sm:px-2 shrink-0 rounded-xl flex items-center justify-center gap-1.5 transition-all cursor-pointer whitespace-nowrap ${
              gameType === 'MATHRACE'
                ? 'bg-amber-500/20 text-amber-300 border border-amber-400/40'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Calculator className="w-3.5 h-3.5" />
            <span>MathBlitz</span>
          </button>
          <button
            onClick={() => {
              setGameType('CHESS');
              setPage(1);
            }}
            className={`py-2 px-3 sm:px-2 shrink-0 rounded-xl flex items-center justify-center gap-1.5 transition-all cursor-pointer whitespace-nowrap ${
              gameType === 'CHESS'
                ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/40'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Crown className="w-3.5 h-3.5" />
            <span>Chess</span>
          </button>
          <button
            onClick={() => {
              setGameType('TRIVIA');
              setPage(1);
            }}
            className={`py-2 px-3 sm:px-2 shrink-0 rounded-xl flex items-center justify-center gap-1.5 transition-all cursor-pointer whitespace-nowrap ${
              gameType === 'TRIVIA'
                ? 'bg-violet-500/20 text-violet-300 border border-violet-400/40'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Brain className="w-3.5 h-3.5" />
            <span>TriviaLab</span>
          </button>
          <button
            onClick={() => {
              setGameType('LYRICS');
              setPage(1);
            }}
            className={`py-2 px-3 sm:px-2 shrink-0 rounded-xl flex items-center justify-center gap-1.5 transition-all cursor-pointer whitespace-nowrap ${
              gameType === 'LYRICS'
                ? 'bg-fuchsia-500/20 text-fuchsia-300 border border-fuchsia-400/40'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Music className="w-3.5 h-3.5" />
            <span>Lyrics</span>
          </button>
          <button
            onClick={() => {
              setGameType('NOREPEAT');
              setPage(1);
            }}
            className={`py-2 px-3 sm:px-2 shrink-0 rounded-xl flex items-center justify-center gap-1.5 transition-all cursor-pointer whitespace-nowrap ${
              gameType === 'NOREPEAT'
                ? 'bg-orange-500/20 text-orange-300 border border-orange-400/40'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <ShieldBan className="w-3.5 h-3.5" />
            <span>MindDodge</span>
          </button>
        </div>

        {/* Navigation Tabs */}
        <div className="flex items-center gap-1.5 sm:gap-2 bg-slate-950/80 p-1 sm:p-1.5 rounded-2xl border border-slate-800/80 text-[11px] sm:text-xs font-bold">
          <button
            onClick={() => {
              setActiveTab('SEASONAL');
              setPage(1);
            }}
            className={`flex-1 py-2 px-1.5 rounded-xl transition-all flex items-center justify-center gap-1.5 whitespace-nowrap ${
              activeTab === 'SEASONAL'
                ? 'bg-gradient-to-r from-accent-primary to-accent-secondary text-slate-950 shadow-md font-black'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Medal className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
            <span className="sm:hidden">Seasonal</span>
            <span className="hidden sm:inline">Seasonal Standing</span>
          </button>

          <button
            onClick={() => {
              setActiveTab('LIFETIME_WINS');
              setPage(1);
            }}
            className={`flex-1 py-2 px-1.5 rounded-xl transition-all flex items-center justify-center gap-1.5 whitespace-nowrap ${
              activeTab === 'LIFETIME_WINS'
                ? 'bg-gradient-to-r from-accent-primary to-accent-secondary text-slate-950 shadow-md font-black'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Crown className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
            <span className="sm:hidden">Wins</span>
            <span className="hidden sm:inline">Lifetime Wins</span>
          </button>

          <button
            onClick={() => {
              setActiveTab('ACCOUNT_LEVEL');
              setPage(1);
            }}
            className={`flex-1 py-2 px-1.5 rounded-xl transition-all flex items-center justify-center gap-1.5 whitespace-nowrap ${
              activeTab === 'ACCOUNT_LEVEL'
                ? 'bg-gradient-to-r from-accent-primary to-accent-secondary text-slate-950 shadow-md font-black'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Zap className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
            <span className="sm:hidden">Level</span>
            <span className="hidden sm:inline">Account Level</span>
          </button>
        </div>

        {/* Leaderboard Table Container */}
        <div className="flex-1 overflow-auto rounded-2xl border border-slate-800 bg-card/60">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-20 text-slate-400 space-y-3">
              <Loader2 className="w-8 h-8 animate-spin text-accent-secondary" />
              <span className="text-xs font-mono">Loading global rankings...</span>
            </div>
          ) : entries.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 px-4 text-center text-slate-400 space-y-2">
              <Trophy className="w-10 h-10 text-slate-600" />
              <p className="text-sm font-bold text-slate-300">No ranked matches recorded yet this season</p>
              <p className="text-xs text-slate-500">Be the first scholar to ascend the academic ladder!</p>
            </div>
          ) : (
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-900/95 text-[10px] sm:text-[11px] font-mono uppercase tracking-wider text-slate-400 border-b border-slate-800 sticky top-0 z-10">
                <tr>
                  <th className="py-2.5 px-2.5 sm:py-3 sm:px-4 w-10 sm:w-16">#</th>
                  <th className="py-2.5 px-2.5 sm:py-3 sm:px-4">Scholar</th>
                  <th className="py-2.5 px-2.5 sm:py-3 sm:px-4">Tier</th>
                  <th className="hidden sm:table-cell py-3 px-4 text-center">Wins</th>
                  <th className="py-2.5 px-2.5 sm:py-3 sm:px-4 text-right">Win %</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 font-medium">
                {entries.map((entry) => {
                  const isTop1 = entry.rank === 1;
                  const isTop2 = entry.rank === 2;
                  const isTop3 = entry.rank === 3;

                  return (
                    <tr
                      key={entry.userId}
                      onClick={() => onSelectScholar?.(entry.username)}
                      className={`hover:bg-slate-800/40 transition-colors cursor-pointer ${
                        isTop1
                          ? 'bg-amber-500/5'
                          : isTop2
                          ? 'bg-slate-300/5'
                          : isTop3
                          ? 'bg-amber-700/5'
                          : ''
                      }`}
                    >
                      {/* Rank badge */}
                      <td className="py-2.5 px-2.5 sm:py-3.5 sm:px-4">
                        <span
                          className={`w-6 h-6 sm:w-7 sm:h-7 rounded-lg sm:rounded-xl flex items-center justify-center font-mono font-black text-[11px] sm:text-xs ${
                            isTop1
                              ? 'bg-gradient-to-tr from-amber-400 to-yellow-300 text-slate-950 shadow-glow'
                              : isTop2
                              ? 'bg-gradient-to-tr from-slate-300 to-slate-100 text-slate-950'
                              : isTop3
                              ? 'bg-gradient-to-tr from-amber-600 to-amber-700 text-white'
                              : 'bg-slate-900 border border-slate-800 text-slate-400'
                          }`}
                        >
                          {entry.rank}
                        </span>
                      </td>

                      {/* Scholar Info */}
                      <td className="py-2.5 px-2.5 sm:py-3.5 sm:px-4">
                        <div className="flex items-center gap-2 sm:gap-2.5 min-w-0">
                          <div className="hidden sm:flex w-8 h-8 rounded-lg bg-slate-800 border border-slate-700 items-center justify-center text-xs font-bold text-accent-secondary shrink-0">
                            {entry.username.slice(0, 2).toUpperCase()}
                          </div>
                          <div className="min-w-0">
                            <div className="flex items-center gap-1 font-bold text-xs sm:text-sm text-white">
                              <span className="truncate max-w-[100px] sm:max-w-none">{entry.username}</span>
                              {isTop1 && <Crown className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-amber-400 fill-current shrink-0" />}
                            </div>
                            <span className="text-[10px] sm:text-[11px] text-slate-400 font-mono block">
                              Lvl {entry.accountLevel}
                              <span className="sm:hidden"> · {entry.totalWins}W/{entry.totalMatches}M</span>
                            </span>
                          </div>
                        </div>
                      </td>

                      {/* Academic Tier & Emblem */}
                      <td className="py-2.5 px-2 sm:py-3.5 sm:px-4">
                        <div className="flex items-center">
                          <RankEmblem
                            tier={entry.tier}
                            division={entry.division}
                            scientistPoints={entry.scientistPoints}
                            size="sm"
                          />
                        </div>
                      </td>

                      {/* Total Wins (Desktop/Tablet) */}
                      <td className="hidden sm:table-cell py-3.5 px-4 text-center font-mono font-bold text-slate-200">
                        {entry.totalWins}
                        <span className="text-[10px] text-slate-500 font-normal">
                          {' '}/ {entry.totalMatches}
                        </span>
                      </td>

                      {/* Win Rate */}
                      <td className="py-2.5 px-2.5 sm:py-3.5 sm:px-4 text-right font-mono font-bold whitespace-nowrap">
                        <span
                          className={
                            entry.winRate >= 60
                              ? 'text-emerald-400'
                              : entry.winRate >= 40
                              ? 'text-amber-400'
                              : 'text-slate-400'
                          }
                        >
                          {entry.winRate}%
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>

        {/* Pagination Footer */}
        <div className="flex items-center justify-between pt-1 text-xs font-mono text-slate-400">
          <span>
            Page <strong className="text-slate-200">{page}</strong> of {totalPages}
          </span>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page <= 1}
              className="p-2 rounded-xl border border-slate-800 bg-slate-900 disabled:opacity-40 hover:bg-slate-800 transition-all text-slate-300"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={page >= totalPages}
              className="p-2 rounded-xl border border-slate-800 bg-slate-900 disabled:opacity-40 hover:bg-slate-800 transition-all text-slate-300"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
