import {
  getLyricsDailyDateKey,
  LYRICS_CATEGORIES,
  LYRICS_DAILY_REWARD_COINS,
  LYRICS_QUESTION_BANK,
  LyricsCategoryId,
  LyricsCategoryMeta,
  LyricsDailyLeaderboardEntry,
  LyricsDifficultyFilter,
  LyricsSoloMode,
} from '@wordchain/shared';
import {
  ArrowRight,
  CheckCircle2,
  ChevronRight,
  Coins,
  Crown,
  Disc3,
  Flame,
  Headphones,
  Heart,
  Home,
  Mic,
  Music,
  Play,
  Radio,
  Settings,
  ShoppingBag,
  Shuffle,
  Swords,
  Timer,
  TrendingUp,
  Trophy,
  User,
  Users,
  Volume2,
  VolumeX,
  X,
  Zap,
} from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { LyricsLibraryTab } from '../components/lyrics/LyricsLibraryTab.js';
import { LyricsShopTab } from '../components/lyrics/LyricsShopTab.js';
import { LyricsWaveform } from '../components/lyrics/LyricsWaveform.js';
import { useAuth } from '../context/AuthContext.js';
import { useLyricsGame } from '../context/LyricsGameContext.js';
import { api } from '../services/api.js';
import {
  loadLyricsWallet,
  LyricsWalletState,
  purchaseLyricsShopItem,
} from '../utils/lyricsWallet.js';
import { soundManager } from '../utils/sound.js';

interface LyricsDashboardProps {
  onStartSolo: (config: {
    mode: LyricsSoloMode;
    category: LyricsCategoryId;
    difficulty: LyricsDifficultyFilter;
  }) => void;
  onOpenPrivateRoom: () => void;
  onOpenLeaderboard: () => void;
  onOpenProfile: () => void;
  onOpenAuth: (tab?: 'login' | 'register') => void;
}

type LyricsTab = 'HOME' | 'RANKING' | 'LIBRARY' | 'SHOP';

const CATEGORY_GRADIENT_CSS: Record<LyricsCategoryMeta['id'], string> = {
  OPM_2000_2026: 'linear-gradient(135deg, #F43F5E 0%, #EF4444 55%, #EA580C 100%)',
  LEGENDS_AS_QUEEN_KR: 'linear-gradient(135deg, #F59E0B 0%, #EAB308 50%, #EA580C 100%)',
  CLASSICS_80S: 'linear-gradient(135deg, #F97316 0%, #D97706 55%, #B45309 100%)',
  CLASSICS_90S: 'linear-gradient(135deg, #D97706 0%, #EA580C 55%, #E11D48 100%)',
  VEVO_2000S_2010S: 'linear-gradient(135deg, #2563EB 0%, #4F46E5 55%, #06B6D4 100%)',
  GEN_Z_2020S: 'linear-gradient(135deg, #10B981 0%, #0D9488 55%, #0891B2 100%)',
  HUGOT_LOVE_SONGS: 'linear-gradient(135deg, #EC4899 0%, #DB2777 55%, #E11D48 100%)',
  ROCK_BANDS: 'linear-gradient(135deg, #475569 0%, #4F46E5 55%, #7C3AED 100%)',
};

function renderCategoryIcon(iconKey: LyricsCategoryMeta['iconKey']) {
  switch (iconKey) {
    case 'mic':
      return <Mic className="w-5 h-5" />;
    case 'crown':
      return <Crown className="w-5 h-5" />;
    case 'disc':
      return <Disc3 className="w-5 h-5" />;
    case 'radio':
      return <Radio className="w-5 h-5" />;
    case 'headphones':
      return <Headphones className="w-5 h-5" />;
    case 'trending':
      return <TrendingUp className="w-5 h-5" />;
    case 'heart':
      return <Heart className="w-5 h-5" />;
    case 'zap':
      return <Zap className="w-5 h-5" />;
  }
}

export const LyricsDashboard: React.FC<LyricsDashboardProps> = ({
  onStartSolo,
  onOpenPrivateRoom,
  onOpenLeaderboard,
  onOpenProfile,
  onOpenAuth,
}) => {
  const { user, loginAsGuest } = useAuth();
  const { joinQueue } = useLyricsGame();

  const [activeTab, setActiveTab] = useState<LyricsTab>('HOME');
  const [wallet, setWallet] = useState<LyricsWalletState>(() => loadLyricsWallet(user?.id));
  const [exploreAllModes, setExploreAllModes] = useState(false);
  const [soundMuted, setSoundMuted] = useState(() => soundManager.getMuted());

  // Category + Difficulty Setup Drawer (3-tap launch flow — Reference Images 6 & 8)
  const [setupMode, setSetupMode] = useState<LyricsSoloMode | 'CASUAL_MULTI' | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<LyricsCategoryId>('ALL_RANDOM');
  const [selectedDifficulty, setSelectedDifficulty] = useState<LyricsDifficultyFilter>('ALL');

  // Daily Leaderboard state
  const [dailyEntries, setDailyEntries] = useState<LyricsDailyLeaderboardEntry[]>([]);
  const [dailyDateKey, setDailyDateKey] = useState<string>(getLyricsDailyDateKey());

  useEffect(() => {
    setWallet(loadLyricsWallet(user?.id));
  }, [user?.id, activeTab]);

  useEffect(() => {
    if (activeTab === 'RANKING' || activeTab === 'HOME') {
      api.lyrics
        .getDailyLeaderboard()
        .then((res) => {
          if (res?.entries) setDailyEntries(res.entries);
          if (res?.dateKey) setDailyDateKey(res.dateKey);
        })
        .catch(() => {});
    }
  }, [activeTab]);

  const lyricsRank = user?.gameRanks?.LYRICS || {
    tier: 'NURSERY' as const,
    division: 3,
    rankExp: 0,
    scientistPoints: 0,
    hiddenMmr: 1000,
  };

  const level = user?.profile?.accountLevel || 1;
  const lifetimeXp = user?.profile?.lifetimeXp || 0;
  const currentLevelFloor = level <= 1 ? 0 : Math.floor(500 * Math.pow(level, 1.4));
  const nextLevelCeil = Math.floor(500 * Math.pow(level + 1, 1.4));
  const levelSpan = Math.max(100, nextLevelCeil - currentLevelFloor);
  const levelProgressXp = Math.max(0, lifetimeXp - currentLevelFloor);
  const levelPct = Math.min(100, Math.round((levelProgressXp / levelSpan) * 100));

  const todayKey = getLyricsDailyDateKey();
  const completedDailyToday = wallet.dailyCompletedDate === todayKey;

  const ensureAuth = async (): Promise<boolean> => {
    if (user) return true;
    try {
      await loginAsGuest();
      return true;
    } catch {
      onOpenAuth('login');
      return false;
    }
  };

  const handleRankedClick = async () => {
    const ok = await ensureAuth();
    if (!ok) return;
    joinQueue('RANKED', 'ALL_RANDOM');
  };

  const handleMultiplayerClick = async () => {
    const ok = await ensureAuth();
    if (!ok) return;
    onOpenPrivateRoom();
  };

  const handleLaunchConfiguredMode = async () => {
    if (!setupMode) return;
    if (setupMode === 'CASUAL_MULTI') {
      const ok = await ensureAuth();
      if (!ok) return;
      joinQueue('CASUAL', selectedCategory);
      setSetupMode(null);
      return;
    }
    onStartSolo({
      mode: setupMode,
      category: selectedCategory,
      difficulty: selectedDifficulty,
    });
    setSetupMode(null);
  };

  const handlePurchaseOrEquip = (itemId: string) => {
    const res = purchaseLyricsShopItem(user?.id, itemId);
    setWallet(res.wallet);
    return { ok: res.ok, error: res.error };
  };

  const toggleSound = () => {
    const next = soundManager.toggleMute();
    setSoundMuted(next);
  };

  const rankLabel = `${lyricsRank.tier.replace(/_/g, ' ')} ${
    lyricsRank.tier === 'SCIENTIST' ? '' : ['I', 'II', 'III'][Math.max(0, Math.min(2, (lyricsRank.division || 3) - 1))]
  }`.trim();

  return (
    <div className="w-full min-w-0 max-w-5xl mx-auto px-3 sm:px-4 py-5 sm:py-7 pb-28 sm:pb-12 space-y-6">
      {/* MAIN STUDIO SHELL (Reference Images 1 & 7) */}
      <div className="rounded-[30px] bg-[#0B0816] border border-violet-500/20 shadow-[0_24px_80px_rgba(8,5,20,0.85)] p-5 sm:p-7 space-y-6">
        {/* Top Player Profile & Coins Bar (Reference Image 1) */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={onOpenProfile}
              className="w-11 h-11 rounded-full bg-[#191230] border border-violet-400/35 flex items-center justify-center text-violet-200 hover:border-violet-300 transition-colors cursor-pointer shrink-0"
            >
              <User className="w-5 h-5" />
            </button>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="font-display font-bold text-base sm:text-lg text-white truncate">
                  {user ? user.displayName || user.username : 'Guest Singer'}
                </span>
                {wallet.equippedBadge && (
                  <span className="px-2 py-0.5 rounded-full bg-pink-500/20 border border-pink-400/35 text-[10px] font-bold text-pink-200">
                    {wallet.equippedBadge}
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-400">
                Level {level} · <span className="text-violet-300 font-semibold">{rankLabel}</span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setActiveTab('SHOP')}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#16102B] border border-amber-400/25 hover:border-amber-400/60 transition-colors cursor-pointer"
              title="Open Lyrics Shop"
            >
              <Coins className="w-4 h-4 text-amber-400" />
              <span className="font-mono font-black text-sm text-white">
                {wallet.coins.toLocaleString()}
              </span>
            </button>

            <button
              type="button"
              onClick={toggleSound}
              className="p-2 rounded-full bg-[#16102B] border border-white/[0.08] text-slate-300 hover:text-white transition-colors cursor-pointer"
              title={soundMuted ? 'Unmute SFX' : 'Mute SFX'}
            >
              {soundMuted ? <VolumeX className="w-4 h-4 text-rose-400" /> : <Volume2 className="w-4 h-4" />}
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('SHOP')}
              className="p-2 rounded-full bg-[#16102B] border border-white/[0.08] text-slate-300 hover:text-white transition-colors cursor-pointer"
              title="Customize Studio Theme"
            >
              <Settings className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Desktop Sub-Nav Pill Strip (Home · Ranking · Library · Shop · Profile) */}
        <div className="hidden sm:flex items-center gap-1.5 p-1.5 rounded-2xl bg-[#130E24] border border-white/[0.06]">
          {(
            [
              { id: 'HOME', label: 'Home', icon: <Home className="w-4 h-4" /> },
              { id: 'RANKING', label: 'Ranking', icon: <Trophy className="w-4 h-4" /> },
              { id: 'LIBRARY', label: `Library (${LYRICS_QUESTION_BANK.length})`, icon: <Music className="w-4 h-4" /> },
              { id: 'SHOP', label: 'Shop', icon: <ShoppingBag className="w-4 h-4" /> },
            ] as const
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setActiveTab(t.id)}
              className={`flex-1 py-2.5 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition-all cursor-pointer ${
                activeTab === t.id
                  ? 'bg-violet-600 text-white shadow-[0_6px_18px_rgba(124,58,237,0.35)]'
                  : 'text-slate-400 hover:text-white hover:bg-white/[0.04]'
              }`}
            >
              {t.icon}
              <span>{t.label}</span>
            </button>
          ))}
          <button
            type="button"
            onClick={onOpenProfile}
            className="flex-1 py-2.5 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-2 text-slate-400 hover:text-white hover:bg-white/[0.04] transition-all cursor-pointer"
          >
            <User className="w-4 h-4" />
            <span>Profile</span>
          </button>
        </div>

        {/* TAB 1: HOME DASHBOARD (Reference Images 1, 6, 7) */}
        {activeTab === 'HOME' && (
          <div className="space-y-6">
            {/* Level Progress Card (Reference Image 1) */}
            <div className="rounded-2xl bg-[#16102B] border border-white/[0.06] px-4 py-3.5 space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-300 font-semibold">Level progress</span>
                <span className="font-mono font-bold text-slate-300">
                  {levelProgressXp.toLocaleString()} / {levelSpan.toLocaleString()} XP
                </span>
              </div>
              <div className="h-2.5 w-full rounded-full bg-[#241B42] overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-violet-500 to-purple-300 transition-all duration-500"
                  style={{ width: `${Math.max(8, levelPct)}%` }}
                />
              </div>
            </div>

            {/* Electric Purple Hero Banner Card (Reference Image 1) */}
            <div className="relative rounded-[26px] bg-gradient-to-br from-[#7C3AED] via-[#6D28D9] to-[#5B21B6] p-6 sm:p-7 overflow-hidden shadow-[0_18px_50px_rgba(109,40,217,0.45)] space-y-5">
              <div className="absolute -right-14 -bottom-14 w-56 h-56 rounded-full bg-fuchsia-400/20 blur-3xl pointer-events-none" />
              <div className="relative z-10 flex items-center justify-between">
                <Music className="w-7 h-7 text-white/90" />
                <LyricsWaveform theme={wallet.equippedTheme} barCount={7} heightPx={28} animated />
              </div>

              <div className="relative z-10 space-y-1">
                <h1 className="text-2xl sm:text-4xl font-display font-black tracking-tight text-white uppercase">
                  GUESS THE LYRICS
                </h1>
                <p className="text-sm sm:text-base text-violet-100/90">
                  Think you know every song? OPM 2000–2026, 80s/90s, Air Supply, Queen, Kenny Rogers &amp; Vevo hits.
                </p>
              </div>

              <button
                type="button"
                onClick={() => {
                  setSetupMode('CLASSIC');
                  setSelectedCategory('ALL_RANDOM');
                  setSelectedDifficulty('ALL');
                }}
                className="relative z-10 w-full py-3.5 sm:py-4 rounded-2xl bg-white hover:bg-violet-50 text-violet-700 font-black text-sm sm:text-base tracking-wide flex items-center justify-center gap-2 shadow-lg transition-all hover:scale-[1.01] cursor-pointer"
              >
                <Play className="w-4 h-4 fill-current" />
                <span>PLAY NOW</span>
              </button>
            </div>

            {/* Game Modes Section (Reference Images 1 & 6) */}
            <div className="space-y-3.5">
              <div className="flex items-center justify-between">
                <h2 className="text-base sm:text-lg font-display font-bold text-white">Game Modes</h2>
                <button
                  type="button"
                  onClick={() => setExploreAllModes((v) => !v)}
                  className="text-xs font-semibold text-violet-300 hover:text-white transition-colors cursor-pointer"
                >
                  {exploreAllModes ? 'Show compact' : 'Explore all'}
                </button>
              </div>

              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                {/* Ranked */}
                <button
                  type="button"
                  onClick={handleRankedClick}
                  className="group rounded-2xl bg-[#16102B] hover:bg-[#1E163B] border border-white/[0.06] hover:border-amber-400/45 p-4 text-left space-y-2.5 transition-all cursor-pointer"
                >
                  <div className="w-9 h-9 rounded-xl bg-amber-500/15 border border-amber-400/30 flex items-center justify-center text-amber-400">
                    <Swords className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="font-bold text-sm sm:text-base text-white">Ranked</div>
                    <p className="text-xs text-slate-400 mt-0.5">Climb the ranks (15 Qs · No hints)</p>
                  </div>
                </button>

                {/* Classic */}
                <button
                  type="button"
                  onClick={() => setSetupMode('CLASSIC')}
                  className="group rounded-2xl bg-[#16102B] hover:bg-[#1E163B] border border-white/[0.06] hover:border-violet-400/50 p-4 text-left space-y-2.5 transition-all cursor-pointer"
                >
                  <div className="w-9 h-9 rounded-xl bg-violet-500/15 border border-violet-400/30 flex items-center justify-center text-violet-300">
                    <Headphones className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="font-bold text-sm sm:text-base text-white">Classic</div>
                    <p className="text-xs text-slate-400 mt-0.5">Play at your pace (10 songs)</p>
                  </div>
                </button>

                {/* Time Attack */}
                <button
                  type="button"
                  onClick={() => setSetupMode('TIME_ATTACK')}
                  className="group rounded-2xl bg-[#16102B] hover:bg-[#1E163B] border border-white/[0.06] hover:border-cyan-400/50 p-4 text-left space-y-2.5 transition-all cursor-pointer"
                >
                  <div className="w-9 h-9 rounded-xl bg-cyan-500/15 border border-cyan-400/30 flex items-center justify-center text-cyan-400">
                    <Timer className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="font-bold text-sm sm:text-base text-white">Time Attack</div>
                    <p className="text-xs text-slate-400 mt-0.5">Beat the 60s clock (+3s / -5s)</p>
                  </div>
                </button>

                {/* Multiplayer */}
                <button
                  type="button"
                  onClick={handleMultiplayerClick}
                  className="group rounded-2xl bg-[#16102B] hover:bg-[#1E163B] border border-white/[0.06] hover:border-pink-400/50 p-4 text-left space-y-2.5 transition-all cursor-pointer"
                >
                  <div className="w-9 h-9 rounded-xl bg-pink-500/15 border border-pink-400/30 flex items-center justify-center text-pink-400">
                    <Users className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="font-bold text-sm sm:text-base text-white">Multiplayer</div>
                    <p className="text-xs text-slate-400 mt-0.5">Challenge friends (2–8P Rooms)</p>
                  </div>
                </button>
              </div>

              {/* Expanded Modes: Survival Mode + Public Casual Queue (Reference Image 6) */}
              {exploreAllModes && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 animate-fadeIn">
                  <button
                    type="button"
                    onClick={() => setSetupMode('SURVIVAL')}
                    className="rounded-2xl bg-[#16102B] hover:bg-[#1E163B] border border-rose-500/25 hover:border-rose-400/60 p-4 flex items-center justify-between gap-3 text-left transition-all cursor-pointer"
                  >
                    <div className="flex items-center gap-3.5">
                      <div className="w-10 h-10 rounded-xl bg-rose-500/15 border border-rose-400/35 flex items-center justify-center text-rose-400 shrink-0">
                        <Heart className="w-5 h-5" />
                      </div>
                      <div>
                        <div className="font-bold text-sm text-white">Survival Mode</div>
                        <p className="text-xs text-slate-400">
                          Start with 3 lives. Difficulty escalates as you survive!
                        </p>
                      </div>
                    </div>
                    <ChevronRight className="w-4 h-4 text-slate-500 shrink-0" />
                  </button>

                  <button
                    type="button"
                    onClick={() => setSetupMode('CASUAL_MULTI')}
                    className="rounded-2xl bg-[#16102B] hover:bg-[#1E163B] border border-pink-500/25 hover:border-pink-400/60 p-4 flex items-center justify-between gap-3 text-left transition-all cursor-pointer"
                  >
                    <div className="flex items-center gap-3.5">
                      <div className="w-10 h-10 rounded-xl bg-pink-500/15 border border-pink-400/35 flex items-center justify-center text-pink-400 shrink-0">
                        <Users className="w-5 h-5" />
                      </div>
                      <div>
                        <div className="font-bold text-sm text-white">Public Quick Match</div>
                        <p className="text-xs text-slate-400">
                          Instant 2–8 player lyric battle in your chosen genre.
                        </p>
                      </div>
                    </div>
                    <ChevronRight className="w-4 h-4 text-slate-500 shrink-0" />
                  </button>
                </div>
              )}
            </div>

            {/* Daily Challenge Full-Width Banner Card (Reference Image 1) */}
            <button
              type="button"
              onClick={() =>
                onStartSolo({
                  mode: 'DAILY',
                  category: 'ALL_RANDOM',
                  difficulty: 'ALL',
                })
              }
              className="w-full rounded-2xl bg-[#16102B] hover:bg-[#1E163B] border border-orange-500/25 hover:border-orange-400/60 p-4 sm:p-5 flex items-center justify-between gap-4 text-left transition-all cursor-pointer"
            >
              <div className="flex items-center gap-4">
                <div className="w-11 h-11 rounded-2xl bg-orange-500/15 border border-orange-400/35 flex items-center justify-center text-orange-400 shrink-0">
                  <Flame className="w-6 h-6" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-display font-bold text-base text-white">Daily Challenge</span>
                    {completedDailyToday && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-400/30 text-[10px] font-bold text-emerald-300">
                        <CheckCircle2 className="w-3 h-3" /> Completed
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-400">
                    Complete today&apos;s 10 standardized songs ({dailyDateKey})
                  </p>
                  <span className="text-xs font-bold text-amber-400 mt-0.5 block">
                    Reward: {LYRICS_DAILY_REWARD_COINS} coins
                    {wallet.dailyStreak > 0 ? ` · 🔥 ${wallet.dailyStreak} day streak` : ''}
                  </span>
                </div>
              </div>
              <ChevronRight className="w-5 h-5 text-slate-400 shrink-0" />
            </button>

            {/* Vibrant Gradient Music Category Selection Preview Grid (Reference Image 6) */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-base sm:text-lg font-display font-bold text-white">
                    Music Categories
                  </h2>
                  <p className="text-xs text-slate-400">
                    Tap any genre to jump straight into a 10-song Classic round
                  </p>
                </div>
                <span className="text-xs font-mono text-violet-300 font-bold">
                  {LYRICS_QUESTION_BANK.length} Tracks
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {/* All Random Tile */}
                <button
                  type="button"
                  onClick={() =>
                    onStartSolo({
                      mode: 'CLASSIC',
                      category: 'ALL_RANDOM',
                      difficulty: 'ALL',
                    })
                  }
                  className="rounded-2xl bg-gradient-to-br from-violet-600 via-purple-600 to-indigo-600 p-4 text-left text-white shadow-md hover:scale-[1.02] transition-transform cursor-pointer flex flex-col justify-between min-h-[96px]"
                >
                  <Shuffle className="w-5 h-5 text-white/90" />
                  <div>
                    <div className="font-display font-black text-sm sm:text-base">All Random</div>
                    <div className="text-[11px] text-white/75">All {LYRICS_QUESTION_BANK.length} songs</div>
                  </div>
                </button>

                {/* 8 Curated Category Tiles */}
                {LYRICS_CATEGORIES.map((cat) => {
                  const count = LYRICS_QUESTION_BANK.filter((s) => s.category === cat.id).length;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() =>
                        onStartSolo({
                          mode: 'CLASSIC',
                          category: cat.id,
                          difficulty: 'ALL',
                        })
                      }
                      style={{ backgroundImage: CATEGORY_GRADIENT_CSS[cat.id] }}
                      className="rounded-2xl p-4 text-left text-white shadow-md hover:scale-[1.02] transition-transform cursor-pointer flex flex-col justify-between min-h-[96px]"
                    >
                      <span className="text-white/90">{renderCategoryIcon(cat.iconKey)}</span>
                      <div>
                        <div className="font-display font-black text-sm sm:text-base leading-tight">
                          {cat.label}
                        </div>
                        <div className="text-[11px] text-white/80">{count} tracks</div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: RANKING & DAILY LEADERBOARD */}
        {activeTab === 'RANKING' && (
          <div className="space-y-5 animate-fadeIn">
            <div className="rounded-2xl bg-gradient-to-r from-violet-950/60 to-amber-950/30 border border-amber-400/25 p-5 flex flex-wrap items-center justify-between gap-4">
              <div className="space-y-1">
                <span className="text-[10px] font-mono font-bold uppercase tracking-[0.18em] text-amber-400">
                  Seasonal Academic Ladder
                </span>
                <h2 className="text-xl font-display font-black text-white">
                  Guess The Lyrics Global Standings
                </h2>
                <p className="text-xs text-slate-400">
                  Your current standing: <strong className="text-violet-200">{rankLabel}</strong> · High Score:{' '}
                  <strong className="text-amber-300">{wallet.highScore.toLocaleString()}</strong>
                </p>
              </div>
              <button
                type="button"
                onClick={onOpenLeaderboard}
                className="px-5 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-xs flex items-center gap-2 cursor-pointer"
              >
                <Trophy className="w-4 h-4" />
                <span>Open Global Leaderboard</span>
              </button>
            </div>

            <div className="rounded-2xl bg-[#130E24] border border-white/[0.07] p-5 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Flame className="w-4 h-4 text-orange-400" />
                  <h3 className="text-sm font-bold text-white">
                    Daily Challenge Leaderboard ({dailyDateKey})
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    onStartSolo({ mode: 'DAILY', category: 'ALL_RANDOM', difficulty: 'ALL' })
                  }
                  className="text-xs font-bold text-violet-300 hover:text-white cursor-pointer"
                >
                  Play Daily →
                </button>
              </div>

              {dailyEntries.length === 0 ? (
                <div className="py-10 text-center text-xs text-slate-400">
                  No runs recorded for today yet — be the first to claim #1 on today&apos;s Daily Challenge!
                </div>
              ) : (
                <div className="space-y-2">
                  {dailyEntries.map((entry) => (
                    <div
                      key={entry.userId}
                      className="rounded-xl bg-[#0B0816] border border-white/[0.06] px-4 py-3 flex items-center justify-between text-xs"
                    >
                      <div className="flex items-center gap-3">
                        <span
                          className={`w-6 h-6 rounded-lg font-mono font-black flex items-center justify-center ${
                            entry.rank === 1
                              ? 'bg-amber-400 text-slate-950'
                              : entry.rank === 2
                              ? 'bg-slate-300 text-slate-950'
                              : entry.rank === 3
                              ? 'bg-orange-500 text-white'
                              : 'bg-white/[0.06] text-slate-400'
                          }`}
                        >
                          {entry.rank}
                        </span>
                        <div>
                          <div className="font-bold text-white">{entry.username}</div>
                          <div className="text-[11px] text-slate-400">
                            {entry.correctCount}/{entry.totalQuestions} correct · 🔥{entry.bestStreak} streak ·{' '}
                            {(entry.avgAnswerTimeMs / 1000).toFixed(1)}s avg
                          </div>
                        </div>
                      </div>
                      <span className="font-mono font-black text-base text-amber-400">
                        {entry.score.toLocaleString()}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 3: LIBRARY */}
        {activeTab === 'LIBRARY' && (
          <LyricsLibraryTab
            onPlayCategory={(category, difficulty) =>
              onStartSolo({ mode: 'CLASSIC', category, difficulty })
            }
          />
        )}

        {/* TAB 4: SHOP */}
        {activeTab === 'SHOP' && (
          <LyricsShopTab wallet={wallet} onPurchaseOrEquip={handlePurchaseOrEquip} />
        )}
      </div>

      {/* MOBILE BOTTOM NAV BAR (Reference Image 1) */}
      <nav className="sm:hidden fixed bottom-0 left-0 right-0 z-40 bg-[#0B0816]/95 backdrop-blur-xl border-t border-white/[0.08] px-2 pt-2 pb-safe grid grid-cols-5 gap-1">
        {(
          [
            { id: 'HOME', label: 'Home', icon: <Home className="w-4 h-4" /> },
            { id: 'RANKING', label: 'Ranking', icon: <Trophy className="w-4 h-4" /> },
            { id: 'LIBRARY', label: 'Library', icon: <Music className="w-4 h-4" /> },
            { id: 'SHOP', label: 'Shop', icon: <ShoppingBag className="w-4 h-4" /> },
          ] as const
        ).map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setActiveTab(t.id)}
            className={`py-1.5 rounded-xl flex flex-col items-center gap-0.5 text-[10px] font-bold transition-colors ${
              activeTab === t.id ? 'text-violet-400' : 'text-slate-400'
            }`}
          >
            {t.icon}
            <span>{t.label}</span>
          </button>
        ))}
        <button
          type="button"
          onClick={onOpenProfile}
          className="py-1.5 rounded-xl flex flex-col items-center gap-0.5 text-[10px] font-bold text-slate-400"
        >
          <User className="w-4 h-4" />
          <span>Profile</span>
        </button>
      </nav>

      {/* CATEGORY & DIFFICULTY SETUP MODAL (3-Tap Flow — Reference Images 6 & 8) */}
      {setupMode && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-[#070510]/85 backdrop-blur-xl animate-fadeIn">
          <div className="w-full max-w-xl max-h-[90dvh] flex flex-col rounded-[28px] bg-[#0B0816] border border-violet-500/30 shadow-[0_24px_80px_rgba(124,58,237,0.3)] overflow-hidden">
            <div className="px-4 sm:px-6 py-3.5 sm:py-4 border-b border-white/[0.08] flex items-center justify-between shrink-0">
              <div>
                <span className="text-[10px] font-mono font-bold uppercase tracking-[0.18em] text-violet-300 block">
                  Step 2 of 3 · Select Music Category
                </span>
                <h3 className="text-base sm:text-lg font-display font-black text-white">
                  {setupMode === 'CLASSIC'
                    ? 'Classic Mode (10 Songs)'
                    : setupMode === 'TIME_ATTACK'
                    ? 'Time Attack (60s Sprint)'
                    : setupMode === 'SURVIVAL'
                    ? 'Survival Mode (3 Lives)'
                    : 'Public Multiplayer Queue'}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSetupMode(null)}
                className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-white/[0.06] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-4 sm:p-6 pb-safe space-y-4 sm:space-y-5 flex-1 overflow-y-auto">
              {/* Category Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                <button
                  type="button"
                  onClick={() => setSelectedCategory('ALL_RANDOM')}
                  className={`rounded-2xl p-3 text-left text-white bg-gradient-to-br from-violet-600 to-indigo-600 border-2 transition-all cursor-pointer ${
                    selectedCategory === 'ALL_RANDOM'
                      ? 'border-white scale-[1.02] shadow-lg'
                      : 'border-transparent opacity-80 hover:opacity-100'
                  }`}
                >
                  <Shuffle className="w-4 h-4 mb-2" />
                  <div className="font-bold text-xs sm:text-sm">All Random</div>
                </button>

                {LYRICS_CATEGORIES.map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setSelectedCategory(cat.id)}
                    style={{ backgroundImage: CATEGORY_GRADIENT_CSS[cat.id] }}
                    className={`rounded-2xl p-3 text-left text-white border-2 transition-all cursor-pointer ${
                      selectedCategory === cat.id
                        ? 'border-white scale-[1.02] shadow-lg'
                        : 'border-transparent opacity-85 hover:opacity-100'
                    }`}
                  >
                    <div className="mb-2">{renderCategoryIcon(cat.iconKey)}</div>
                    <div className="font-bold text-xs sm:text-sm leading-tight">{cat.shortLabel}</div>
                  </button>
                ))}
              </div>

              {/* Difficulty Selector (Hidden for Survival since Survival escalates automatically, and Casual Multi) */}
              {setupMode !== 'SURVIVAL' && setupMode !== 'CASUAL_MULTI' && (
                <div className="space-y-2">
                  <span className="text-xs font-bold text-slate-300 block">Select Difficulty</span>
                  <div className="grid grid-cols-4 gap-2">
                    {(
                      [
                        { id: 'ALL', label: 'Mixed' },
                        { id: 'EASY', label: 'Easy' },
                        { id: 'NORMAL', label: 'Normal' },
                        { id: 'HARD', label: 'Hard' },
                      ] as const
                    ).map((d) => (
                      <button
                        key={d.id}
                        type="button"
                        onClick={() => setSelectedDifficulty(d.id)}
                        className={`py-2.5 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                          selectedDifficulty === d.id
                            ? 'bg-violet-600 text-white border-violet-400'
                            : 'bg-[#16102B] text-slate-400 border-white/[0.08] hover:text-white'
                        }`}
                      >
                        {d.label}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <button
                type="button"
                onClick={handleLaunchConfiguredMode}
                className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-violet-600 via-purple-600 to-fuchsia-600 hover:from-violet-500 hover:to-fuchsia-500 text-white font-black text-sm tracking-wide flex items-center justify-center gap-2 shadow-[0_12px_32px_rgba(124,58,237,0.4)] cursor-pointer"
              >
                <span>{setupMode === 'CASUAL_MULTI' ? 'FIND MATCH' : 'START GAME'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
