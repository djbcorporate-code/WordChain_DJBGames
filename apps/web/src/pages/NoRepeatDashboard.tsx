import {
  getNoRepeatDailyDateKey,
  getNoRepeatDailyPuzzleNumber,
  NOREPEAT_CATEGORIES,
  NOREPEAT_DAILY_LEVELS,
  NOREPEAT_PROMPT_BANK,
  NoRepeatCategoryId,
  NoRepeatDailyLeaderboardEntry,
  NoRepeatSoloMode,
  RANK_TIER_CONFIGS,
} from '@wordchain/shared';
import {
  AlertCircle,
  ArrowDown,
  Calendar,
  ChevronDown,
  ChevronUp,
  Clock,
  Heart,
  HelpCircle,
  Infinity as InfinityIcon,
  KeyRound,
  Lock,
  Play,
  ShieldBan,
  Sparkles,
  Swords,
  Trophy,
  Users,
} from 'lucide-react';
import React, { useEffect, useMemo, useState } from 'react';
import { GhostProbeMascot, ProbeMood } from '../components/norepeat/GhostProbeMascot.js';
import { RankEmblem } from '../components/RankEmblem.js';
import { useAuth } from '../context/AuthContext.js';
import { useNoRepeatGame } from '../context/NoRepeatGameContext.js';
import { api } from '../services/api.js';
import { soundManager } from '../utils/sound.js';

interface NoRepeatDashboardProps {
  onOpenAuth: (tab?: 'login' | 'register') => void;
  onStartSolo: (mode: NoRepeatSoloMode, category: NoRepeatCategoryId) => void;
  onOpenPrivateModal: () => void;
}

export const NoRepeatDashboard: React.FC<NoRepeatDashboardProps> = ({
  onOpenAuth,
  onStartSolo,
  onOpenPrivateModal,
}) => {
  const { user } = useAuth();
  const { joinQueue, error, kickedNotice, clearError, dismissKickedNotice } = useNoRepeatGame();

  const [selectedCategory, setSelectedCategory] = useState<NoRepeatCategoryId>('ALL');
  const [showHowToPlay, setShowHowToPlay] = useState(false);
  const [dailyEntries, setDailyEntries] = useState<NoRepeatDailyLeaderboardEntry[]>([]);
  const [previewMood, setPreviewMood] = useState<ProbeMood>('IDLE');

  const triggerPreviewDodge = () => {
    setPreviewMood((curr) => (curr === 'SAFE' ? 'DESCENDING' : 'SAFE'));
    soundManager.playMindDodgeDive();
    window.setTimeout(() => setPreviewMood('IDLE'), 750);
  };

  const dailyDateKey = useMemo(() => getNoRepeatDailyDateKey(), []);
  const dailyNumber = useMemo(() => getNoRepeatDailyPuzzleNumber(dailyDateKey), [dailyDateKey]);

  useEffect(() => {
    api.noRepeat
      .getDailyLeaderboard(dailyDateKey)
      .then((res) => setDailyEntries(res.entries || []))
      .catch(() => {});
  }, [dailyDateKey]);

  const noRepeatRank = user?.gameRanks?.NOREPEAT || {
    tier: 'NURSERY' as const,
    division: 3,
    rankExp: 0,
    scientistPoints: 0,
    hiddenMmr: 1000,
  };
  const tierCfg = RANK_TIER_CONFIGS[noRepeatRank.tier];
  const matchesPlayed = user?.profile?.totalMatches ?? 0;
  const rankedMatchesNeeded = Math.max(0, 3 - matchesPlayed);
  const isRankedUnlocked = Boolean(user?.emailVerified && rankedMatchesNeeded === 0);

  const handleCasualQueue = () => {
    if (!user) {
      onOpenAuth('login');
      return;
    }
    joinQueue('CASUAL', selectedCategory);
  };

  const handleRankedQueue = () => {
    if (!user) {
      onOpenAuth('login');
      return;
    }
    joinQueue('RANKED', 'ALL');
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
      {/* Error / Kicked Banner */}
      {(error || kickedNotice) && (
        <div className="rounded-2xl border border-rose-500/40 bg-rose-950/50 px-4 py-3 flex items-center justify-between gap-3 text-xs text-rose-200">
          <div className="flex items-center gap-2 min-w-0">
            <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
            <span className="break-words">{error || kickedNotice}</span>
          </div>
          <button
            type="button"
            onClick={() => {
              clearError();
              dismissKickedNotice();
            }}
            className="font-bold text-rose-300 hover:text-white cursor-pointer shrink-0"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Executive Obsidian Hero Launch Console */}
      <section className="relative overflow-hidden rounded-3xl obsidian-panel bg-obsidian-grid">
        <div className="h-[2px] w-full bg-gradient-to-r from-orange-400 via-rose-500 to-lime-400" />
        <div className="absolute -top-28 -right-24 w-80 h-80 bg-orange-500/12 blur-[110px] rounded-full pointer-events-none" />
        <div className="absolute -bottom-28 -left-24 w-72 h-72 bg-rose-500/10 blur-[110px] rounded-full pointer-events-none" />

        <div className="relative z-10 p-4 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-5 sm:gap-6">
          <div className="space-y-3.5 max-w-2xl min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-orange-500/15 border border-orange-400/35 text-orange-300 text-[10px] font-mono font-bold uppercase tracking-[0.14em]">
                <ShieldBan className="w-3.5 h-3.5 shrink-0" />
                <span>Arena 07 · MindDodge</span>
              </span>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-lime-500/10 border border-lime-400/30 text-lime-300 text-[10px] font-mono font-bold uppercase">
                🇵🇭 {NOREPEAT_PROMPT_BANK.length} PH Hints · 6 Themes
              </span>
            </div>

            <div className="space-y-1">
              <h1 className="font-display text-3xl sm:text-5xl font-bold text-white tracking-tight leading-tight">
                Mind<span className="text-orange-400">Dodge</span>
              </h1>
              <p className="text-xs sm:text-sm font-mono font-bold uppercase tracking-[0.14em] text-lime-300">
                Do Not Repeat The Same Word As Mine
              </p>
            </div>

            <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
              Philippines General Knowledge edition! You get a <strong>3-second read timer</strong> before typing unlocks. Read the hint (like <em>&ldquo;Name a city in Metro Manila&rdquo;</em>) and dodge the System&apos;s secret popular pick (like <strong>Manila</strong>) — shortened words &amp; acronyms (like <strong>QC</strong>, <strong>BGC</strong>, <strong>UP</strong>, <strong>CamSur</strong>) are accepted!
            </p>

            {/* Primary Instant-Play Bar + Collapsible How to Play (Krillion Flow) */}
            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => {
                  soundManager.playMindDodgeDive();
                  onStartSolo('DAILY', 'ALL');
                }}
                className="px-5 py-3 rounded-2xl bg-gradient-to-r from-orange-500 via-rose-500 to-amber-500 hover:from-orange-400 hover:to-amber-400 text-slate-950 font-black uppercase tracking-wider text-xs inline-flex items-center gap-2 shadow-lg shadow-orange-500/25 active:scale-[0.98] transition-all cursor-pointer"
              >
                <Calendar className="w-4 h-4" />
                <span>Begin Daily #{dailyNumber} Descent</span>
                <ArrowDown className="w-3.5 h-3.5 animate-bounce" />
              </button>

              <button
                type="button"
                onClick={() => {
                  soundManager.playMindDodgeDive();
                  onStartSolo('ENDLESS', selectedCategory);
                }}
                className="px-4 py-3 rounded-2xl bg-white/[0.06] hover:bg-lime-400/20 border border-lime-400/35 text-lime-200 hover:text-white font-bold text-xs inline-flex items-center gap-2 transition-all cursor-pointer"
              >
                <InfinityIcon className="w-4 h-4 text-lime-400" />
                <span>Solo Endless Dive</span>
              </button>

              <button
                type="button"
                onClick={() => setShowHowToPlay((v) => !v)}
                className="px-3.5 py-3 rounded-2xl bg-white/[0.03] hover:bg-white/[0.08] border border-white/[0.1] text-xs font-bold text-slate-300 hover:text-white inline-flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <HelpCircle className="w-3.5 h-3.5 text-orange-300" />
                <span>How to Play</span>
                {showHowToPlay ? (
                  <ChevronUp className="w-3.5 h-3.5" />
                ) : (
                  <ChevronDown className="w-3.5 h-3.5" />
                )}
              </button>
            </div>

            {showHowToPlay && (
              <div className="rounded-2xl obsidian-inset p-4 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-slate-300 animate-fadeIn">
                <div className="flex items-start gap-2.5">
                  <Sparkles className="w-4 h-4 text-orange-400 shrink-0 mt-0.5" />
                  <span>
                    <strong className="text-white block">1. Read the Hint &amp; Outthink</strong>
                    The System favors popular top-of-mind words — dodge obvious picks!
                  </span>
                </div>
                <div className="flex items-start gap-2.5">
                  <Heart className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                  <span>
                    <strong className="text-white block">2. 3 Lives Out of 3</strong>
                    Matching the System&apos;s secret word or timing out costs 1 life.
                  </span>
                </div>
                <div className="flex items-start gap-2.5">
                  <Clock className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                  <span>
                    <strong className="text-white block">3. 3s Read + 20s → 5s Clock</strong>
                    Preview every hint for 3s before typing unlocks. The timer drops 1s per level until the 5s floor!
                  </span>
                </div>
                <div className="flex items-start gap-2.5">
                  <Users className="w-4 h-4 text-lime-400 shrink-0 mt-0.5" />
                  <span>
                    <strong className="text-white block">4. Acronyms &amp; Shortcuts Allowed</strong>
                    Type nicknames, acronyms, or shortened words (QC, UP, ADMU, CamSur, Bora) — invalid words let you retry live!
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* Right Column: Interactive Ghost Probe Preview Chamber + Standing Card */}
          <div className="shrink-0 w-full lg:w-72 space-y-3">
            <button
              type="button"
              onClick={triggerPreviewDodge}
              title="Tap Ghost Probe to test thrusters!"
              className="group relative w-full h-28 rounded-2xl border border-orange-400/25 bg-gradient-to-b from-[#0b0e1a] via-[#130f22] to-[#060911] overflow-hidden flex items-center justify-between px-4 cursor-pointer hover:border-lime-400/45 transition-colors text-left"
            >
              <div
                className={`pointer-events-none absolute inset-0 ${
                  previewMood === 'DESCENDING' ? 'animate-shaft-warp opacity-80' : 'animate-shaft-drift opacity-45'
                }`}
                style={{
                  backgroundImage:
                    'linear-gradient(to right, rgba(251,146,60,0.09) 1px, transparent 1px), linear-gradient(to bottom, rgba(251,146,60,0.09) 1px, transparent 1px)',
                  backgroundSize: '36px 28px',
                }}
              />
              <div className="relative z-10 space-y-1">
                <span className="text-[9px] font-mono font-black uppercase tracking-[0.18em] text-orange-300 block">
                  Ghost Probe Mk-I
                </span>
                <span className="text-xs font-bold text-white block">
                  {previewMood === 'SAFE'
                    ? 'Laser Dodged! −240m'
                    : previewMood === 'DESCENDING'
                    ? 'Thrusters Full Burn!'
                    : 'Tap to Test Dodge'}
                </span>
                <span className="text-[10px] font-mono text-slate-400 block">
                  Rarer words sink deeper
                </span>
              </div>
              <div
                className={`relative z-10 ${
                  previewMood === 'SAFE'
                    ? 'animate-probe-deflect'
                    : previewMood === 'DESCENDING'
                    ? 'animate-probe-dive'
                    : 'animate-probe-hover'
                }`}
              >
                <GhostProbeMascot mood={previewMood} size={64} />
              </div>
            </button>

            <div className="w-full rounded-2xl obsidian-inset p-4 sm:p-5 space-y-3">
            {user ? (
              <>
                <div className="flex items-center justify-between text-[10px] font-mono uppercase tracking-[0.16em] text-slate-400 font-bold">
                  <span>MindDodge Standing</span>
                  <span className="text-orange-300">MMR {noRepeatRank.hiddenMmr}</span>
                </div>
                <RankEmblem
                  tier={noRepeatRank.tier}
                  division={noRepeatRank.division}
                  scientistPoints={noRepeatRank.scientistPoints}
                  size="md"
                />
                {noRepeatRank.tier !== 'SCIENTIST' && tierCfg && (
                  <div className="space-y-1.5 pt-1">
                    <div className="flex justify-between text-[10px] font-mono text-slate-400">
                      <span>Division Progress</span>
                      <span className="text-slate-200">{noRepeatRank.rankExp} / 100 EXP</span>
                    </div>
                    <div className="h-1.5 rounded-full bg-white/[0.06] overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-orange-400 to-lime-400 rounded-full"
                        style={{ width: `${Math.min(100, Math.max(4, noRepeatRank.rankExp))}%` }}
                      />
                    </div>
                  </div>
                )}
              </>
            ) : (
              <div className="space-y-2.5">
                <span className="text-[10px] font-mono uppercase tracking-[0.16em] text-orange-300 font-bold block">
                  Play Instantly or Sign In
                </span>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Try Daily #{dailyNumber} or Solo Endless immediately, or sign in to climb the Ranked Ladder and save daily scores.
                </p>
                <button
                  type="button"
                  onClick={() => onOpenAuth('login')}
                  className="w-full py-2.5 rounded-xl bg-orange-500/20 hover:bg-orange-500/30 border border-orange-400/40 text-orange-200 font-bold text-xs cursor-pointer"
                >
                  Sign In / Register
                </button>
              </div>
            )}
            </div>
          </div>
        </div>
      </section>

      {/* Category Filter Strip (Solo Endless & Casual Public) */}
      <section className="rounded-3xl obsidian-panel p-4 sm:p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <span className="text-[10px] font-mono uppercase tracking-[0.18em] text-orange-400 font-bold block">
              Hint Pool Filter (Solo Endless &amp; Casual Queue)
            </span>
            <h2 className="text-sm sm:text-base font-display font-bold text-white">
              Choose All Mixed or Focus on a Theme
            </h2>
          </div>
          <span className="text-[11px] font-mono text-slate-400">
            {selectedCategory === 'ALL'
              ? `${NOREPEAT_PROMPT_BANK.length} prompts active`
              : `${NOREPEAT_PROMPT_BANK.filter((p) => p.category === selectedCategory).length} prompts active`}
          </span>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setSelectedCategory('ALL')}
            className={`px-3 py-2 rounded-xl text-xs font-bold border transition-all cursor-pointer inline-flex items-center gap-1.5 ${
              selectedCategory === 'ALL'
                ? 'border-orange-400 bg-orange-500/20 text-white'
                : 'border-white/[0.08] bg-white/[0.03] text-slate-400 hover:text-white'
            }`}
          >
            <span>🎲</span>
            <span>All Mixed ({NOREPEAT_PROMPT_BANK.length})</span>
          </button>
          {NOREPEAT_CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setSelectedCategory(cat.id)}
              className={`px-3 py-2 rounded-xl text-xs font-bold border transition-all cursor-pointer inline-flex items-center gap-1.5 ${
                selectedCategory === cat.id
                  ? 'border-orange-400 bg-orange-500/20 text-white'
                  : 'border-white/[0.08] bg-white/[0.03] text-slate-400 hover:text-white'
              }`}
            >
              <span>{cat.emoji}</span>
              <span>{cat.shortLabel}</span>
            </button>
          ))}
        </div>
      </section>

      {/* Play Mode Cards Grid */}
      <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
        {/* 1. Casual Multiplayer */}
        <div className="rounded-3xl obsidian-card hover:border-orange-400/45 transition-all p-5 flex flex-col justify-between gap-4">
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="px-2.5 py-1 rounded-full text-[10px] font-mono font-bold uppercase bg-orange-500/15 text-orange-300 border border-orange-400/30">
                Casual · 2–8 Players
              </span>
              <Users className="w-4 h-4 text-orange-400" />
            </div>
            <h3 className="text-lg font-display font-bold text-white">Public Survival Room</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Simultaneous blind submission across 2–8 players. Matching the System Word costs 1 life — last survivor wins!
            </p>
          </div>
          <button
            type="button"
            onClick={handleCasualQueue}
            className="w-full py-3 rounded-2xl bg-white/[0.06] hover:bg-orange-500 text-orange-200 hover:text-slate-950 border border-orange-400/35 font-black text-xs uppercase tracking-wider inline-flex items-center justify-center gap-2 transition-all cursor-pointer"
          >
            <Play className="w-3.5 h-3.5 fill-current" />
            <span>Queue Casual</span>
          </button>
        </div>

        {/* 2. Ranked Ladder */}
        <div className="rounded-3xl obsidian-card hover:border-amber-400/50 transition-all p-5 flex flex-col justify-between gap-4">
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="px-2.5 py-1 rounded-full text-[10px] font-mono font-bold uppercase bg-amber-500/15 text-amber-300 border border-amber-400/30">
                Ranked · All Mixed
              </span>
              <Swords className="w-4 h-4 text-amber-400" />
            </div>
            <h3 className="text-lg font-display font-bold text-white">Competitive Ladder</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Standard 3s read countdown + 20s → 5s clock, 3 lives, All Mixed PH hints. Climb your independent MindDodge Academic Rank &amp; Global Leaderboard.
            </p>
          </div>

          {user && !isRankedUnlocked ? (
            <div className="rounded-xl obsidian-inset px-3 py-2.5 text-[11px] text-slate-400 flex items-center gap-2">
              <Lock className="w-3.5 h-3.5 text-amber-400 shrink-0" />
              <span>
                {!user.emailVerified
                  ? 'Verify account email to unlock Ranked.'
                  : `Play ${rankedMatchesNeeded} more match(es) to unlock Ranked.`}
              </span>
            </div>
          ) : (
            <button
              type="button"
              onClick={handleRankedQueue}
              className="w-full py-3 rounded-2xl bg-gradient-to-r from-amber-300 via-amber-400 to-orange-400 hover:from-amber-200 hover:to-orange-300 text-slate-950 font-black text-xs uppercase tracking-wider inline-flex items-center justify-center gap-2 shadow-glowGold transition-all cursor-pointer"
            >
              <Trophy className="w-3.5 h-3.5" />
              <span>Queue Ranked</span>
            </button>
          )}
        </div>

        {/* 3. Private Room */}
        <div className="rounded-3xl obsidian-card hover:border-lime-400/45 transition-all p-5 flex flex-col justify-between gap-4">
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="px-2.5 py-1 rounded-full text-[10px] font-mono font-bold uppercase bg-lime-500/15 text-lime-300 border border-lime-400/30">
                Private · Voice + Chat
              </span>
              <KeyRound className="w-4 h-4 text-lime-400" />
            </div>
            <h3 className="text-lg font-display font-bold text-white">Host or Join Friends</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Create a 6-character code lounge for 2–8 friends with custom Category Pack, Level 1 clock, Starting Lives, AI Bots &amp; Open Mic Voice.
            </p>
          </div>
          <button
            type="button"
            onClick={handlePrivate}
            className="w-full py-3 rounded-2xl bg-white/[0.06] hover:bg-lime-400 text-lime-200 hover:text-slate-950 border border-lime-400/35 font-black text-xs uppercase tracking-wider inline-flex items-center justify-center gap-2 transition-all cursor-pointer"
          >
            <KeyRound className="w-3.5 h-3.5" />
            <span>Open Private Room</span>
          </button>
        </div>
      </section>

      {/* Today's Daily 10 Leaderboard (Krillion-Style Daily Board) */}
      <section className="rounded-3xl obsidian-panel p-4 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <span className="text-[10px] font-mono uppercase tracking-[0.18em] text-orange-400 font-bold block">
              Daily Seeded Board · {dailyDateKey}
            </span>
            <h2 className="text-base sm:text-lg font-display font-bold text-white">
              Daily Challenge #{dailyNumber} Top Survivors ({NOREPEAT_DAILY_LEVELS} Levels)
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onStartSolo('DAILY', 'ALL')}
            className="px-3.5 py-2 rounded-xl bg-orange-500/15 hover:bg-orange-500/25 border border-orange-400/35 text-xs font-bold text-orange-200 cursor-pointer"
          >
            Attempt Today&apos;s Run
          </button>
        </div>

        {dailyEntries.length === 0 ? (
          <div className="rounded-2xl obsidian-inset p-5 text-center text-xs text-slate-400">
            No daily runs posted yet today — be the first to complete Daily #{dailyNumber}!
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {dailyEntries.slice(0, 10).map((e) => (
              <div
                key={e.userId}
                className="rounded-2xl obsidian-inset px-3.5 py-2.5 flex items-center justify-between gap-3 text-xs"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="w-6 h-6 rounded-lg bg-orange-500/15 text-orange-300 font-mono font-black flex items-center justify-center shrink-0">
                    #{e.rank}
                  </span>
                  <div className="min-w-0">
                    <span className="font-bold text-white block truncate">{e.username}</span>
                    <span className="text-[10px] font-mono text-slate-400">
                      {e.levelsCleared}/{NOREPEAT_DAILY_LEVELS} cleared · {e.livesRemaining}❤️ left
                    </span>
                  </div>
                </div>
                <span className="font-mono font-black text-amber-300 shrink-0">
                  {e.score.toLocaleString()}
                </span>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
