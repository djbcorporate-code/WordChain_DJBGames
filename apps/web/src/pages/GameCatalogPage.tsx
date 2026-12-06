import {
  GameType,
  LYRICS_CATEGORIES,
  LYRICS_QUESTION_BANK,
  NOREPEAT_CATEGORIES,
  NOREPEAT_PROMPT_BANK,
  TRIVIA_CATEGORIES,
  TRIVIA_QUESTION_BANK,
} from '@wordchain/shared';
import {
  ArrowUpRight,
  Brain,
  Calculator,
  Crown,
  Fingerprint,
  Hash,
  KeyRound,
  LogIn,
  Music,
  ShieldBan,
  ShieldCheck,
  Sparkles,
  Swords,
  Trophy,
  UserPlus,
  Users,
  Zap,
} from 'lucide-react';
import React, { useState } from 'react';
import { BrandLogo } from '../components/BrandLogo.js';
import { RankEmblem } from '../components/RankEmblem.js';
import { useAuth } from '../context/AuthContext.js';
import { socketService } from '../services/socket.js';

interface GameCatalogPageProps {
  onSelectGame: (game: GameType) => void;
  onOpenAuth: (tab?: 'login' | 'register') => void;
  onOpenLeaderboard: () => void;
  onOpenProfile: () => void;
}

type CatalogFilter = 'ALL' | 'RANKED' | 'SPEED_WORD' | 'STRATEGY_TRIVIA' | 'SOCIAL';

export const GameCatalogPage: React.FC<GameCatalogPageProps> = ({
  onSelectGame,
  onOpenAuth,
  onOpenLeaderboard,
  onOpenProfile,
}) => {
  const { user, loginAsGuest } = useAuth();
  const [roomCodeInput, setRoomCodeInput] = useState('');
  const [joiningRoom, setJoiningRoom] = useState(false);
  const [activeFilter, setActiveFilter] = useState<CatalogFilter>('ALL');

  const wordRank = user?.gameRanks?.WORDCHAIN ||
    user?.currentRank || {
      tier: 'NURSERY' as const,
      division: 3,
      rankExp: 0,
      scientistPoints: 0,
      hiddenMmr: 1000,
    };
  const mathRank = user?.gameRanks?.MATHRACE || {
    tier: 'NURSERY' as const,
    division: 3,
    rankExp: 0,
    scientistPoints: 0,
    hiddenMmr: 1000,
  };
  const chessRank = user?.gameRanks?.CHESS || {
    tier: 'NURSERY' as const,
    division: 3,
    rankExp: 0,
    scientistPoints: 0,
    hiddenMmr: 1000,
  };
  const triviaRank = user?.gameRanks?.TRIVIA || {
    tier: 'NURSERY' as const,
    division: 3,
    rankExp: 0,
    scientistPoints: 0,
    hiddenMmr: 1000,
  };
  const lyricsRank = user?.gameRanks?.LYRICS || {
    tier: 'NURSERY' as const,
    division: 3,
    rankExp: 0,
    scientistPoints: 0,
    hiddenMmr: 1000,
  };
  const noRepeatRank = user?.gameRanks?.NOREPEAT || {
    tier: 'NURSERY' as const,
    division: 3,
    rankExp: 0,
    scientistPoints: 0,
    hiddenMmr: 1000,
  };

  const handleQuickJoin = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = roomCodeInput.trim().toUpperCase();
    if (cleaned.length < 4) return;
    if (!user) {
      onOpenAuth('login');
      return;
    }
    setJoiningRoom(true);
    socketService.joinRoom(cleaned);
    setTimeout(() => setJoiningRoom(false), 1200);
  };

  const games = [
    {
      id: 'WORDCHAIN' as GameType,
      code: '01',
      name: 'WordChain',
      tagline: 'Tactical Vocabulary Survival',
      description:
        'Chain valid words under accelerating turn clocks across 4 languages, deploy 4 arena skills, and survive elimination rounds.',
      players: '2–4 Players',
      modeLabel: 'Ranked + Casual',
      tags: ['EN / TL / BS / MIX', '4 Tactical Skills', 'Time Attack'],
      cta: 'Launch WordChain',
      accentBar: 'from-cyan-400 via-sky-400 to-indigo-500',
      iconWrap: 'bg-cyan-500/12 border-cyan-400/30 text-cyan-300',
      hoverBorder: 'hover:border-cyan-400/45',
      ctaStyle:
        'bg-white/[0.06] hover:bg-cyan-400 text-cyan-200 hover:text-slate-950 border border-cyan-400/30',
      icon: <Swords className="w-6 h-6" />,
      rank: wordRank,
      filters: ['ALL', 'RANKED', 'SPEED_WORD'] as CatalogFilter[],
      spanClass: 'lg:col-span-6',
    },
    {
      id: 'MATHRACE' as GameType,
      code: '02',
      name: 'MathBlitz',
      tagline: '10-Round Speed Arithmetic',
      description:
        'Pick hidden numbers in 3 seconds across 5 difficulty tiers (1–9 up to 1–200). All picks forge one live equation — fastest solves win.',
      players: '2–6 Players',
      modeLabel: 'Ranked + Casual',
      tags: ['10 Rounds', '5 Difficulty Tiers', '+ − × & 4-Choice ÷'],
      cta: 'Launch MathBlitz',
      accentBar: 'from-amber-300 via-amber-500 to-orange-500',
      iconWrap: 'bg-amber-500/12 border-amber-400/30 text-amber-300',
      hoverBorder: 'hover:border-amber-400/45',
      ctaStyle:
        'bg-white/[0.06] hover:bg-amber-400 text-amber-200 hover:text-slate-950 border border-amber-400/30',
      icon: <Calculator className="w-6 h-6" />,
      rank: mathRank,
      filters: ['ALL', 'RANKED', 'SPEED_WORD'] as CatalogFilter[],
      spanClass: 'lg:col-span-6',
    },
    {
      id: 'CHESS' as GameType,
      code: '03',
      name: 'Sovereign Chess',
      tagline: '2P · 3P Hex · 4P Cross Boards',
      description:
        'Classic 8×8 Chess, 3-Player Hexagonal 96-cell warfare, and 4-Player 14×14 Cross battles with live chess clocks.',
      players: '2–4 Players',
      modeLabel: 'Ranked + Casual',
      tags: ['2P 8×8', '3P Hex 96', '4P Cross 14×14'],
      cta: 'Launch Chess',
      accentBar: 'from-emerald-400 via-teal-400 to-cyan-400',
      iconWrap: 'bg-emerald-500/12 border-emerald-400/30 text-emerald-300',
      hoverBorder: 'hover:border-emerald-400/45',
      ctaStyle:
        'bg-white/[0.06] hover:bg-emerald-400 text-emerald-200 hover:text-slate-950 border border-emerald-400/30',
      icon: <Crown className="w-6 h-6" />,
      rank: chessRank,
      filters: ['ALL', 'RANKED', 'STRATEGY_TRIVIA'] as CatalogFilter[],
      spanClass: 'lg:col-span-6',
    },
    {
      id: 'IMPOSTOR' as GameType,
      code: '04',
      name: 'Who Is The Impostor',
      tagline: 'Spy Noir Social Deduction',
      description:
        'Crewmates share a Secret Word while Impostors blend in off subtle clues across 14 curated categories with live voice & voting.',
      players: '3–10 Humans',
      modeLabel: 'Unranked Party',
      tags: ['14 Categories', 'Voice + Chat', 'Zero AI Bots'],
      cta: 'Enter Spy Lounge',
      accentBar: 'from-rose-500 via-red-500 to-orange-500',
      iconWrap: 'bg-rose-500/12 border-rose-400/30 text-rose-300',
      hoverBorder: 'hover:border-rose-400/45',
      ctaStyle:
        'bg-white/[0.06] hover:bg-rose-500 text-rose-200 hover:text-white border border-rose-500/35',
      icon: <Fingerprint className="w-6 h-6" />,
      rank: null,
      filters: ['ALL', 'SOCIAL'] as CatalogFilter[],
      spanClass: 'lg:col-span-6',
    },
    {
      id: 'TRIVIA' as GameType,
      code: '05',
      name: 'TriviaLab',
      tagline: 'Strategic 1–10 Wager Trivia',
      description:
        `Inspect only the Category & Theme Clue before wagering single-use point chips 1–10 (max 55 pts). Execute fuzzy-graded free-text answers across ${TRIVIA_QUESTION_BANK.length} curated briefings and ${TRIVIA_CATEGORIES.length} domains covering PH Culture, Sports, MCU, Science/AI, Nature, Medicine, World Music, Philosophy, Finance, Pop Culture & Engineering.`,
      players: '1–8 Players',
      modeLabel: 'Featured · Ranked + Solo',
      tags: [
        '1–10 Unique Stakes',
        `${TRIVIA_QUESTION_BANK.length} Briefings · ${TRIVIA_CATEGORIES.length} Domains`,
        'PH · Sports · MCU · Science · Finance',
        'Solo + Multiplayer',
      ],
      cta: 'Enter TriviaLab Hub',
      accentBar: 'from-amber-300 via-violet-500 to-cyan-400',
      iconWrap: 'bg-violet-500/15 border-violet-400/35 text-amber-300',
      hoverBorder: 'hover:border-amber-400/55',
      ctaStyle:
        'bg-gradient-to-r from-amber-300 via-amber-400 to-yellow-500 hover:from-amber-200 hover:to-amber-400 text-slate-950 font-black shadow-glowGold',
      icon: <Brain className="w-6 h-6" />,
      rank: triviaRank,
      filters: ['ALL', 'RANKED', 'STRATEGY_TRIVIA'] as CatalogFilter[],
      spanClass: 'lg:col-span-6',
      featured: false,
    },
    {
      id: 'LYRICS' as GameType,
      code: '06',
      name: 'Guess The Lyrics',
      tagline: 'Know the Song. Finish the Line.',
      description: `Finish iconic lines across ${LYRICS_QUESTION_BANK.length} tracks & ${LYRICS_CATEGORIES.length + 1} categories — OPM 2000–2026, Air Supply, Queen, Kenny Rogers, 80s/90s Classics, Vevo & 2020s hits — with Classic, Ranked, Time Attack, Survival, Daily Challenge & 2–8P Multiplayer.`,
      players: '1–8 Players',
      modeLabel: 'NEW · Ranked + 6 Modes',
      tags: [
        `${LYRICS_QUESTION_BANK.length} Songs · 9 Genres`,
        'OPM · 80s/90s · Vevo',
        'Daily + Time Attack',
        '2–8P Multiplayer',
      ],
      cta: 'Enter Lyrics Studio',
      accentBar: 'from-pink-500 via-violet-500 to-cyan-400',
      iconWrap: 'bg-fuchsia-500/15 border-fuchsia-400/35 text-fuchsia-300',
      hoverBorder: 'hover:border-fuchsia-400/55',
      ctaStyle:
        'bg-gradient-to-r from-violet-600 via-purple-600 to-fuchsia-600 hover:from-violet-500 hover:to-fuchsia-500 text-white font-black shadow-[0_10px_28px_rgba(124,58,237,0.4)]',
      icon: <Music className="w-6 h-6" />,
      rank: lyricsRank,
      filters: ['ALL', 'RANKED', 'STRATEGY_TRIVIA', 'SOCIAL'] as CatalogFilter[],
      spanClass: 'lg:col-span-6',
      featured: false,
    },
    {
      id: 'NOREPEAT' as GameType,
      code: '07',
      name: 'Do Not Repeat The Same Word As Mine',
      tagline: 'Dodge the System Word · Shrinking Clock',
      description: `The System reveals a hint and secretly locks 1 popular answer — repeat it or time out and lose 1 of your 3 lives as the clock shrinks from 15s to 5s across ${NOREPEAT_PROMPT_BANK.length} curated prompts & ${NOREPEAT_CATEGORIES.length} themes.`,
      players: '1–8 Players',
      modeLabel: 'NEW · Daily + Solo + Ranked',
      tags: [
        `${NOREPEAT_PROMPT_BANK.length} Hints · ${NOREPEAT_CATEGORIES.length} Themes`,
        '3 Lives · 15s → 5s Clock',
        'Daily 10 + Endless',
        '2–8P Last Survivor',
      ],
      cta: 'Enter Mind-Dodge Arena',
      accentBar: 'from-orange-400 via-rose-500 to-lime-400',
      iconWrap: 'bg-orange-500/15 border-orange-400/35 text-orange-300',
      hoverBorder: 'hover:border-orange-400/55',
      ctaStyle:
        'bg-gradient-to-r from-orange-500 via-rose-500 to-amber-500 hover:from-orange-400 hover:to-amber-400 text-slate-950 font-black shadow-[0_10px_28px_rgba(249,115,22,0.35)]',
      icon: <ShieldBan className="w-6 h-6" />,
      rank: noRepeatRank,
      filters: ['ALL', 'RANKED', 'SPEED_WORD', 'SOCIAL'] as CatalogFilter[],
      spanClass: 'lg:col-span-12',
      featured: true,
    },
  ];

  const visibleGames = games.filter((g) => g.filters.includes(activeFilter));

  const filterButtons: { id: CatalogFilter; label: string; count: number }[] = [
    { id: 'ALL', label: 'All Arenas', count: 7 },
    { id: 'RANKED', label: 'Ranked Ladders', count: 6 },
    { id: 'STRATEGY_TRIVIA', label: 'Strategy & Trivia', count: 3 },
    { id: 'SPEED_WORD', label: 'Word & Speed', count: 3 },
    { id: 'SOCIAL', label: 'Social Party', count: 3 },
  ];

  return (
    <div className="w-full min-w-0 max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-4 sm:py-9 space-y-6 sm:space-y-8 animate-fadeIn">
      {/* TOP EXECUTIVE BENTO HERO (12-Col) */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-5 items-stretch min-w-0">
        {/* Main Hero Command Panel (8 cols) */}
        <div className="lg:col-span-8 min-w-0 w-full relative overflow-hidden rounded-3xl obsidian-panel bg-obsidian-grid p-4 sm:p-8 flex flex-col justify-between gap-5 sm:gap-6">
          <div className="absolute -top-28 -right-24 w-80 h-80 bg-violet-600/15 blur-[100px] rounded-full pointer-events-none" />
          <div className="absolute -bottom-28 -left-20 w-72 h-72 bg-amber-400/10 blur-[100px] rounded-full pointer-events-none" />

          <div className="relative z-10 space-y-3 sm:space-y-4 min-w-0">
            <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
              <span className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1 rounded-full bg-amber-400/10 border border-amber-400/30 text-amber-300 text-[10px] font-mono font-bold uppercase tracking-[0.12em] sm:tracking-[0.18em] max-w-full">
                <Sparkles className="w-3 h-3 shrink-0" />
                <span className="truncate">DJB Arcade · Portal</span>
              </span>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/25 text-emerald-300 text-[10px] font-mono font-bold uppercase tracking-[0.12em]">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                7 Arenas Live
              </span>
            </div>

            <h1 className="font-display text-2xl sm:text-5xl font-bold tracking-tight text-white leading-[1.12] break-words">
              Seven Arenas. <span className="text-gradient">One Executive</span> Profile.
            </h1>

            <p className="text-xs sm:text-[15px] text-slate-400 max-w-2xl leading-relaxed">
              Carry your permanent Account Level, Lifetime XP, and Cosmetics seamlessly across every title — each with its own dedicated seasonal Academic Ladder, real-time matchmaking, and Open Mic voice rooms.
            </p>
          </div>

          {/* Integrated Quick-Join Room Code Bar */}
          <div className="relative z-10 pt-4 border-t border-white/[0.08] flex flex-col sm:flex-row sm:items-center justify-between gap-3 min-w-0">
            <div className="flex items-start sm:items-center gap-2.5 min-w-0">
              <div className="w-9 h-9 rounded-xl bg-white/[0.05] border border-white/[0.1] flex items-center justify-center text-amber-300 shrink-0">
                <KeyRound className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <span className="text-xs font-bold text-white block leading-tight">
                  Direct Room Access
                </span>
                <span className="text-[11px] text-slate-400 block leading-snug">
                  Auto-routes any 6-char code into WordChain, MathBlitz, Chess, Impostor, TriviaLab, Lyrics, or No Repeat.
                </span>
              </div>
            </div>

            <form onSubmit={handleQuickJoin} className="flex items-center gap-2 w-full sm:w-auto min-w-0 shrink-0">
              <div className="relative flex-1 min-w-0 sm:w-40">
                <Hash className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  maxLength={8}
                  value={roomCodeInput}
                  onChange={(e) => setRoomCodeInput(e.target.value.toUpperCase())}
                  placeholder="CODE12"
                  className="w-full min-w-0 pl-8 pr-3 py-2.5 rounded-xl bg-[#05070E]/90 border border-white/[0.12] focus:border-amber-400/70 outline-none font-mono font-bold text-xs text-white uppercase tracking-[0.2em] placeholder:text-slate-600"
                />
              </div>
              <button
                type="submit"
                disabled={roomCodeInput.trim().length < 4 || joiningRoom}
                className="px-4 py-2.5 rounded-xl bg-white/[0.08] hover:bg-amber-400 hover:text-slate-950 disabled:opacity-40 text-white border border-white/[0.12] font-bold text-xs transition-all shrink-0 cursor-pointer"
              >
                {joiningRoom ? 'Routing...' : 'Join'}
              </button>
            </form>
          </div>
        </div>

        {/* Account Executive Telemetry Panel (4 cols) */}
        <div className="lg:col-span-4 min-w-0 w-full rounded-3xl obsidian-panel p-4 sm:p-6 flex flex-col justify-between gap-4 sm:gap-5">
          {user ? (
            <>
              <div className="space-y-4 min-w-0">
                <div className="flex items-center justify-between gap-2 min-w-0">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-2xl bg-gradient-to-br from-amber-300/20 to-violet-500/25 border border-amber-400/35 flex items-center justify-center font-mono font-black text-sm text-amber-200 shrink-0">
                      {(user.displayName || user.username).slice(0, 2).toUpperCase()}
                    </div>
                    <div className="min-w-0">
                      <span className="text-[10px] font-mono uppercase tracking-[0.16em] text-emerald-400 font-bold block">
                        Session Active
                      </span>
                      <button
                        onClick={onOpenProfile}
                        className="text-base sm:text-lg font-display font-bold text-white hover:text-amber-300 transition-colors truncate block max-w-full text-left cursor-pointer"
                      >
                        {user.displayName || user.username}
                      </button>
                    </div>
                  </div>
                  <span className="px-2.5 py-1 rounded-xl bg-amber-400/15 border border-amber-400/35 text-amber-300 font-mono font-black text-xs shrink-0">
                    LVL {user.profile.accountLevel}
                  </span>
                </div>

                {/* Telemetry KPI Triad */}
                <div className="grid grid-cols-3 gap-1.5 sm:gap-2">
                  <div className="obsidian-inset rounded-2xl p-2 sm:p-3 text-center min-w-0">
                    <span className="text-[8px] sm:text-[9px] font-mono uppercase tracking-wider sm:tracking-widest text-slate-500 block truncate">
                      Lifetime XP
                    </span>
                    <span className="font-mono font-black text-xs sm:text-sm text-white mt-0.5 block truncate">
                      {user.profile.lifetimeXp}
                    </span>
                  </div>
                  <div className="obsidian-inset rounded-2xl p-2 sm:p-3 text-center min-w-0">
                    <span className="text-[8px] sm:text-[9px] font-mono uppercase tracking-wider sm:tracking-widest text-slate-500 block truncate">
                      Victories
                    </span>
                    <span className="font-mono font-black text-xs sm:text-sm text-amber-300 mt-0.5 block truncate">
                      {user.profile.totalWins}
                    </span>
                  </div>
                  <div className="obsidian-inset rounded-2xl p-2 sm:p-3 text-center min-w-0">
                    <span className="text-[8px] sm:text-[9px] font-mono uppercase tracking-wider sm:tracking-widest text-slate-500 block truncate">
                      Matches
                    </span>
                    <span className="font-mono font-black text-xs sm:text-sm text-cyan-300 mt-0.5 block truncate">
                      {user.profile.totalMatches}
                    </span>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2 sm:gap-2.5 pt-2 border-t border-white/[0.07]">
                <button
                  onClick={onOpenProfile}
                  className="py-2.5 px-2.5 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] border border-white/[0.09] text-xs font-bold text-slate-100 transition-all cursor-pointer truncate"
                >
                  Open Dossier
                </button>
                <button
                  onClick={onOpenLeaderboard}
                  className="py-2.5 px-2.5 rounded-xl bg-amber-400/12 hover:bg-amber-400/20 border border-amber-400/30 text-xs font-bold text-amber-300 flex items-center justify-center gap-1.5 transition-all cursor-pointer truncate"
                >
                  <Trophy className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">Leaderboards</span>
                </button>
              </div>
            </>
          ) : (
            <div className="flex flex-col justify-between h-full gap-4">
              <div className="space-y-2.5">
                <div className="flex items-center gap-2.5">
                  <BrandLogo size="xs" />
                  <div>
                    <span className="text-[10px] font-mono uppercase tracking-[0.16em] text-amber-400 font-bold block">
                      Universal Access
                    </span>
                    <h2 className="text-base font-display font-bold text-white leading-tight">
                      Single-Account Portal
                    </h2>
                  </div>
                </div>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Register once to unlock Casual, Ranked ladders, Private rooms, and Voice chat across all 7 arenas — or jump straight in with an Instant Guest Pass.
                </p>
              </div>

              <div className="space-y-2">
                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={() => onOpenAuth('login')}
                    className="py-2.5 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] border border-white/[0.1] text-white font-bold text-xs flex items-center justify-center gap-1.5 transition-all cursor-pointer"
                  >
                    <LogIn className="w-3.5 h-3.5" /> Sign In
                  </button>
                  <button
                    onClick={() => onOpenAuth('register')}
                    className="py-2.5 rounded-xl bg-gradient-to-r from-amber-300 via-amber-400 to-yellow-500 hover:from-amber-200 hover:to-amber-400 text-slate-950 font-black text-xs flex items-center justify-center gap-1.5 shadow-glowGold transition-all cursor-pointer"
                  >
                    <UserPlus className="w-3.5 h-3.5" /> Register
                  </button>
                </div>
                <button
                  onClick={() => loginAsGuest().catch(() => {})}
                  className="w-full py-2.5 rounded-xl border border-dashed border-white/[0.16] hover:border-amber-400/50 text-slate-300 hover:text-amber-200 text-xs font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer"
                >
                  <Zap className="w-3.5 h-3.5 text-amber-400" />
                  <span>Continue as Instant Guest</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* FILTER BAR & SECTION HEADER */}
      <section className="space-y-5 min-w-0 w-full">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 min-w-0">
          <div className="min-w-0">
            <span className="text-[10px] font-mono uppercase tracking-[0.2em] text-amber-400 font-bold block">
              Arena Directory
            </span>
            <h2 className="text-xl sm:text-2xl font-display font-bold text-white tracking-tight">
              Select Your Competitive Arena
            </h2>
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar w-full md:w-auto max-w-full min-w-0 pb-1 md:pb-0">
            {filterButtons.map((btn) => {
              const active = activeFilter === btn.id;
              return (
                <button
                  key={btn.id}
                  onClick={() => setActiveFilter(btn.id)}
                  className={`px-3 py-1.5 rounded-xl text-[11px] font-mono font-bold whitespace-nowrap border transition-all cursor-pointer shrink-0 ${
                    active
                      ? 'bg-amber-400/15 text-amber-200 border-amber-400/40'
                      : 'bg-white/[0.03] text-slate-400 border-white/[0.07] hover:text-white hover:bg-white/[0.06]'
                  }`}
                >
                  {btn.label} <span className="opacity-60">({btn.count})</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* 12-COLUMN EXECUTIVE BENTO GRID */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-5 min-w-0">
          {visibleGames.map((game) => {
            const isWideFeatured = Boolean(game.featured && activeFilter === 'ALL');
            return (
              <div
                key={game.id}
                className={`group relative overflow-hidden rounded-3xl obsidian-card ${game.hoverBorder} transition-all duration-300 hover:-translate-y-0.5 flex flex-col justify-between min-w-0 w-full ${
                  isWideFeatured ? 'lg:col-span-12' : 'lg:col-span-6'
                }`}
              >
                {/* Top Architectural Accent Hairline */}
                <div className={`h-[2px] w-full bg-gradient-to-r ${game.accentBar} opacity-75 group-hover:opacity-100 transition-opacity`} />

                <div
                  className={`p-4 sm:p-7 flex flex-col justify-between gap-4 sm:gap-6 flex-1 ${
                    isWideFeatured ? 'lg:flex-row lg:items-center' : ''
                  }`}
                >
                  <div className={`space-y-3.5 sm:space-y-4 ${isWideFeatured ? 'lg:max-w-2xl' : ''}`}>
                    {/* Header Metadata Row */}
                    <div className="flex flex-wrap items-start justify-between gap-2.5 sm:gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <div
                          className={`w-11 h-11 sm:w-12 sm:h-12 rounded-2xl border flex items-center justify-center shrink-0 ${game.iconWrap}`}
                        >
                          {game.icon}
                        </div>
                        <div className="min-w-0">
                          <span className="text-[10px] font-mono uppercase tracking-[0.14em] sm:tracking-[0.18em] text-slate-500 font-bold block truncate">
                            ARENA {game.code} · {game.modeLabel}
                          </span>
                          <h3 className="text-lg sm:text-2xl font-display font-bold text-white tracking-tight leading-tight">
                            {game.name}
                          </h3>
                        </div>
                      </div>

                      <span className="px-2.5 py-1 rounded-full bg-white/[0.04] border border-white/[0.08] text-slate-300 text-[10px] font-mono font-bold flex items-center gap-1 shrink-0">
                        <Users className="w-3 h-3 text-amber-400" />
                        {game.players}
                      </span>
                    </div>

                    <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
                      {game.description}
                    </p>

                    <div className="flex flex-wrap gap-1.5">
                      {game.tags.map((tag) => (
                        <span
                          key={tag}
                          className="px-2.5 py-1 rounded-lg bg-[#05070E]/80 border border-white/[0.07] text-[10px] font-mono text-slate-300"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Action & Standing Column */}
                  <div
                    className={`space-y-3.5 ${
                      isWideFeatured
                        ? 'w-full lg:w-72 shrink-0 pt-4 lg:pt-0 border-t lg:border-t-0 lg:border-l border-white/[0.08] lg:pl-6'
                        : 'pt-4 border-t border-white/[0.07]'
                    }`}
                  >
                    {game.rank ? (
                      user && (
                        <div className="flex items-center justify-between obsidian-inset px-3.5 py-2.5 rounded-2xl">
                          <span className="text-[10px] font-mono uppercase tracking-wider text-slate-500 font-bold">
                            Standing
                          </span>
                          <RankEmblem
                            tier={game.rank.tier}
                            division={game.rank.division}
                            scientistPoints={game.rank.scientistPoints}
                            size="sm"
                          />
                        </div>
                      )
                    ) : (
                      <div className="flex items-center justify-between obsidian-inset px-3.5 py-2.5 rounded-2xl">
                        <span className="text-[10px] font-mono uppercase tracking-wider text-rose-300/80 font-bold">
                          Format
                        </span>
                        <span className="text-[11px] font-mono font-bold text-slate-200">
                          Social Party · Unranked
                        </span>
                      </div>
                    )}

                    <button
                      onClick={() => onSelectGame(game.id)}
                      className={`w-full py-3.5 px-5 rounded-2xl font-bold text-sm flex items-center justify-center gap-2 transition-all cursor-pointer ${game.ctaStyle}`}
                    >
                      <span>{game.cta}</span>
                      <ArrowUpRight className="w-4 h-4 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Bottom Executive Guarantees Strip */}
      <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-[11px] font-mono text-slate-500 pt-2">
        <span className="flex items-center gap-1.5">
          <ShieldCheck className="w-3.5 h-3.5 text-amber-400" /> Authoritative Real-Time Servers
        </span>
        <span className="hidden sm:inline text-slate-700">•</span>
        <span>Shared Level &amp; Cosmetics Across All 7 Titles</span>
        <span className="hidden sm:inline text-slate-700">•</span>
        <span>Independent Nursery → Scientist Ladders</span>
      </div>
    </div>
  );
};
