import { GameType } from '@wordchain/shared';
import {
  Brain,
  Calculator,
  Crown,
  Fingerprint,
  LayoutGrid,
  LogOut,
  Music,
  ShieldAlert,
  ShieldBan,
  Swords,
  Trophy,
  User as UserIcon,
  Zap,
} from 'lucide-react';
import React from 'react';
import { useAuth } from '../context/AuthContext.js';
import { BrandLogo } from './BrandLogo.js';
import { RankEmblem } from './RankEmblem.js';

interface NavbarProps {
  onOpenAuth: (initialTab: 'login' | 'register' | 'verify') => void;
  onOpenLeaderboard?: () => void;
  onOpenProfile?: () => void;
  onOpenAdmin?: () => void;
  activeGame?: 'CATALOG' | GameType;
  canSwitchGames?: boolean;
  onSelectGame?: (game: GameType) => void;
  onReturnToCatalog?: () => void;
}

const NAV_GAMES: {
  id: GameType;
  label: string;
  activeClass: string;
  icon: React.ReactNode;
}[] = [
  {
    id: 'WORDCHAIN',
    label: 'WordChain',
    activeClass: 'bg-cyan-500/15 text-cyan-200 border-cyan-400/35',
    icon: <Swords className="w-3.5 h-3.5 text-cyan-400" />,
  },
  {
    id: 'MATHRACE',
    label: 'MathBlitz',
    activeClass: 'bg-amber-500/15 text-amber-200 border-amber-400/35',
    icon: <Calculator className="w-3.5 h-3.5 text-amber-400" />,
  },
  {
    id: 'CHESS',
    label: 'Chess',
    activeClass: 'bg-emerald-500/15 text-emerald-200 border-emerald-400/35',
    icon: <Crown className="w-3.5 h-3.5 text-emerald-400" />,
  },
  {
    id: 'IMPOSTOR',
    label: 'Impostor',
    activeClass: 'bg-rose-500/15 text-rose-200 border-rose-400/35',
    icon: <Fingerprint className="w-3.5 h-3.5 text-rose-400" />,
  },
  {
    id: 'TRIVIA',
    label: 'TriviaLab',
    activeClass: 'bg-violet-500/15 text-violet-200 border-violet-400/35',
    icon: <Brain className="w-3.5 h-3.5 text-violet-400" />,
  },
  {
    id: 'LYRICS',
    label: 'Lyrics',
    activeClass: 'bg-fuchsia-500/15 text-fuchsia-200 border-fuchsia-400/35',
    icon: <Music className="w-3.5 h-3.5 text-fuchsia-400" />,
  },
  {
    id: 'NOREPEAT',
    label: 'MindDodge',
    activeClass: 'bg-orange-500/15 text-orange-200 border-orange-400/35',
    icon: <ShieldBan className="w-3.5 h-3.5 text-orange-400" />,
  },
];

export const Navbar: React.FC<NavbarProps> = ({
  onOpenAuth,
  onOpenLeaderboard,
  onOpenProfile,
  onOpenAdmin,
  activeGame = 'CATALOG',
  canSwitchGames = true,
  onSelectGame,
  onReturnToCatalog,
}) => {
  const { user, logout, loginAsGuest } = useAuth();

  const activeRank =
    activeGame === 'CATALOG' || activeGame === 'IMPOSTOR'
      ? null
      : activeGame === 'MATHRACE'
      ? user?.gameRanks?.MATHRACE || { tier: 'NURSERY' as const, division: 3, scientistPoints: 0 }
      : activeGame === 'CHESS'
      ? user?.gameRanks?.CHESS || { tier: 'NURSERY' as const, division: 3, scientistPoints: 0 }
      : activeGame === 'TRIVIA'
      ? user?.gameRanks?.TRIVIA || { tier: 'NURSERY' as const, division: 3, scientistPoints: 0 }
      : activeGame === 'LYRICS'
      ? user?.gameRanks?.LYRICS || { tier: 'NURSERY' as const, division: 3, scientistPoints: 0 }
      : activeGame === 'NOREPEAT'
      ? user?.gameRanks?.NOREPEAT || { tier: 'NURSERY' as const, division: 3, scientistPoints: 0 }
      : user?.gameRanks?.WORDCHAIN || user?.currentRank;

  return (
    <header className="sticky top-0 z-40 w-full max-w-full border-b border-white/[0.08] bg-[#05070E]/90 backdrop-blur-xl shrink-0">
      <div className="w-full max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 h-14 sm:h-16 flex items-center justify-between gap-2 sm:gap-3 min-w-0">
        {/* Brand Crest & Wordmark */}
        <button
          type="button"
          onClick={onReturnToCatalog}
          className="flex items-center gap-2 sm:gap-3 shrink-0 text-left group cursor-pointer min-w-0"
          title="Return to DJB Arcade Overview"
        >
          <BrandLogo
            size="sm"
            className="w-8 h-8 sm:w-9 sm:h-9 shrink-0 group-hover:scale-105 transition-transform drop-shadow-[0_0_12px_rgba(245,196,81,0.22)]"
          />
          <div className="min-w-0 leading-tight">
            <div className="flex items-center gap-1.5">
              <span className="font-display font-bold text-[15px] sm:text-lg tracking-tight text-white whitespace-nowrap">
                DJB<span className="text-gold-400">Arcade</span>
              </span>
              <span className="hidden sm:inline-flex items-center gap-1 text-[9px] font-mono font-bold uppercase tracking-[0.16em] px-1.5 py-0.5 rounded bg-white/[0.05] text-slate-400 border border-white/[0.08]">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                LIVE
              </span>
            </div>
            <p className="text-[10px] font-mono uppercase tracking-[0.14em] text-slate-500 hidden sm:block whitespace-nowrap">
              {activeGame === 'MATHRACE'
                ? '02 // MathBlitz Arithmetic'
                : activeGame === 'CHESS'
                ? '03 // Sovereign Chess'
                : activeGame === 'IMPOSTOR'
                ? '04 // Spy Deduction'
                : activeGame === 'TRIVIA'
                ? '05 // TriviaLab Wager'
                : activeGame === 'LYRICS'
                ? '06 // Guess The Lyrics'
                : activeGame === 'NOREPEAT'
                ? '07 // MindDodge Survival'
                : activeGame === 'WORDCHAIN'
                ? '01 // WordChain Survival'
                : 'Executive Multi-Game Suite'}
            </p>
          </div>
        </button>

        {/* Center Command Bar: Quick Game Switcher (Desktop) */}
        <nav className="hidden xl:flex items-center gap-0.5 p-1 rounded-2xl bg-white/[0.03] border border-white/[0.07]">
          <button
            type="button"
            disabled={!canSwitchGames}
            onClick={onReturnToCatalog}
            className={`px-2 py-1.5 rounded-xl text-[11px] font-mono font-bold uppercase tracking-wider flex items-center gap-1 transition-all border cursor-pointer disabled:opacity-50 ${
              activeGame === 'CATALOG'
                ? 'bg-amber-400/15 text-amber-200 border-amber-400/35'
                : 'text-slate-400 hover:text-white border-transparent hover:bg-white/[0.04]'
            }`}
          >
            <LayoutGrid className="w-3.5 h-3.5 text-amber-400" />
            <span>Hub</span>
          </button>

          {NAV_GAMES.map((item) => {
            const isActive = activeGame === item.id;
            return (
              <button
                key={item.id}
                type="button"
                disabled={!canSwitchGames && !isActive}
                onClick={() => canSwitchGames && onSelectGame?.(item.id)}
                className={`px-2 py-1.5 rounded-xl text-[11px] font-semibold flex items-center gap-1 transition-all border cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
                  isActive
                    ? item.activeClass
                    : 'text-slate-400 hover:text-slate-100 border-transparent hover:bg-white/[0.04]'
                }`}
              >
                {item.icon}
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Right Utility & Account Telemetry */}
        <div className="flex items-center gap-1 sm:gap-2 shrink-0">
          <button
            onClick={onOpenLeaderboard}
            className="flex items-center justify-center gap-1.5 p-2 sm:px-2.5 sm:py-1.5 rounded-xl text-xs font-semibold text-slate-300 hover:text-white bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.08] hover:border-amber-400/35 transition-all cursor-pointer"
            title="Global Leaderboards"
            aria-label="Global Leaderboards"
          >
            <Trophy className="w-3.5 h-3.5 text-amber-400" />
            <span className="hidden 2xl:inline">Ranks</span>
          </button>

          {user ? (
            <div className="flex items-center gap-1 sm:gap-2">
              {user.role === 'ADMIN' && (
                <button
                  onClick={onOpenAdmin}
                  className="flex items-center gap-1 p-2 sm:px-2.5 sm:py-1.5 rounded-xl bg-rose-500/15 border border-rose-500/30 text-rose-300 text-xs font-bold hover:bg-rose-500/25 transition-all cursor-pointer"
                  title="Admin Operations Console"
                  aria-label="Admin Console"
                >
                  <ShieldAlert className="w-3.5 h-3.5 text-rose-400" />
                  <span className="hidden lg:inline">Admin</span>
                </button>
              )}

              {/* Active Rank Chip */}
              {activeGame === 'IMPOSTOR' ? (
                <div className="hidden md:flex items-center gap-1.5 bg-rose-950/40 border border-rose-500/30 px-2.5 py-1 rounded-xl text-[10px] font-mono font-bold uppercase tracking-wider text-rose-300">
                  <Fingerprint className="w-3.5 h-3.5 text-rose-400" />
                  <span>Unranked</span>
                </div>
              ) : (
                activeRank && (
                  <button
                    type="button"
                    onClick={onOpenProfile}
                    className="hidden sm:flex items-center bg-white/[0.03] hover:bg-white/[0.06] border border-white/[0.08] hover:border-amber-400/35 px-2.5 py-1 rounded-xl cursor-pointer transition-all"
                    title="View Competitive Standing"
                  >
                    <RankEmblem
                      tier={activeRank.tier}
                      division={activeRank.division}
                      scientistPoints={activeRank.scientistPoints}
                      size="sm"
                    />
                  </button>
                )
              )}

              {/* Profile & Level Pill */}
              <button
                onClick={onOpenProfile}
                className="flex items-center gap-1.5 sm:gap-2 pl-1.5 sm:pl-2 pr-2 sm:pr-2.5 py-1 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.09] hover:border-white/[0.2] transition-all cursor-pointer max-w-[118px] sm:max-w-none"
                title="Open Scholar Dossier & Cosmetics"
              >
                <div className="w-6 h-6 rounded-lg bg-gradient-to-br from-amber-300/25 to-violet-500/30 border border-amber-400/30 flex items-center justify-center text-[10px] font-mono font-black text-amber-200 shrink-0">
                  {(user.displayName || user.username).slice(0, 2).toUpperCase()}
                </div>
                <div className="flex flex-col text-left leading-none min-w-0">
                  <span className="text-[11px] sm:text-xs font-bold text-white max-w-[58px] sm:max-w-[100px] truncate">
                    {user.displayName || user.username}
                  </span>
                  <span className="text-[9px] font-mono font-bold text-amber-400/90 mt-0.5">
                    LVL {user.profile.accountLevel}
                  </span>
                </div>
              </button>

              <button
                onClick={logout}
                className="p-2 rounded-xl bg-white/[0.03] hover:bg-rose-500/15 hover:text-rose-300 text-slate-400 border border-white/[0.08] hover:border-rose-500/35 transition-colors cursor-pointer"
                title="Sign Out"
                aria-label="Sign Out"
              >
                <LogOut className="w-3.5 h-3.5" />
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-1 sm:gap-2">
              <button
                onClick={() => loginAsGuest().catch(() => {})}
                className="p-2 sm:px-3 sm:py-1.5 rounded-xl text-xs font-bold bg-white/[0.05] hover:bg-white/[0.1] text-slate-200 border border-white/[0.1] flex items-center gap-1.5 transition-all cursor-pointer"
                title="Play instantly as Guest"
                aria-label="Play as Guest"
              >
                <Zap className="w-3.5 h-3.5 text-amber-400" />
                <span className="hidden sm:inline">Guest</span>
              </button>
              <button
                onClick={() => onOpenAuth('login')}
                className="px-2 sm:px-3 py-1.5 rounded-xl text-[11px] sm:text-xs font-bold text-slate-300 hover:text-white hover:bg-white/[0.06] transition-colors cursor-pointer whitespace-nowrap"
              >
                Sign In
              </button>
              <button
                onClick={() => onOpenAuth('register')}
                className="px-2.5 sm:px-3.5 py-1.5 rounded-xl text-[11px] sm:text-xs font-black bg-gradient-to-r from-amber-300 via-amber-400 to-yellow-500 hover:from-amber-200 hover:to-amber-400 text-slate-950 shadow-glowGold transition-all active:scale-95 cursor-pointer whitespace-nowrap"
              >
                Register
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Mobile & Tablet Quick Game-Switcher Strip (<xl) */}
      {canSwitchGames && (
        <nav
          aria-label="Quick Game Switcher"
          className="xl:hidden w-full max-w-full border-t border-white/[0.06] bg-[#060912]/90 px-3 py-1.5 overflow-x-auto no-scrollbar"
        >
          <div className="flex items-center gap-1.5 min-w-max">
            <button
              type="button"
              onClick={onReturnToCatalog}
              className={`px-2.5 py-1.5 rounded-xl text-[11px] font-mono font-bold uppercase tracking-wider flex items-center gap-1.5 transition-all border cursor-pointer shrink-0 ${
                activeGame === 'CATALOG'
                  ? 'bg-amber-400/15 text-amber-200 border-amber-400/35'
                  : 'bg-white/[0.02] text-slate-400 hover:text-white border-white/[0.06]'
              }`}
            >
              <LayoutGrid className="w-3.5 h-3.5 text-amber-400" />
              <span>Hub</span>
            </button>

            {NAV_GAMES.map((item) => {
              const isActive = activeGame === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectGame?.(item.id)}
                  className={`px-2.5 py-1.5 rounded-xl text-[11px] font-semibold flex items-center gap-1.5 transition-all border cursor-pointer shrink-0 ${
                    isActive
                      ? item.activeClass
                      : 'bg-white/[0.02] text-slate-400 hover:text-slate-100 border-white/[0.06]'
                  }`}
                >
                  {item.icon}
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>
        </nav>
      )}
    </header>
  );
};
