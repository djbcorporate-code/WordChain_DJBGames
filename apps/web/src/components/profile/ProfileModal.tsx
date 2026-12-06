import {
  AcademicRankTier,
  COSMETIC_AVATARS,
  RANK_TIER_CONFIGS,
} from '@wordchain/shared';
import {
  Award,
  BookOpen,
  Calendar,
  Check,
  Compass,
  Crown,
  GraduationCap,
  History,
  Lock,
  Palette,
  Pencil,
  Scroll,
  Shield,
  Trophy,
  User,
  X,
  Zap,
} from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext.js';
import { api } from '../../services/api.js';
import { RankEmblem } from '../RankEmblem.js';

interface ProfileModalProps {
  isOpen: boolean;
  username?: string; // If undefined, displays logged-in user
  onClose: () => void;
}

export const ProfileModal: React.FC<ProfileModalProps> = ({
  isOpen,
  username,
  onClose,
}) => {
  const { user: currentUser, refreshUser, updateUsername } = useAuth();
  const [activeTab, setActiveTab] = useState<'OVERVIEW' | 'LOCKER' | 'HISTORY'>('OVERVIEW');
  const [profileData, setProfileData] = useState<any | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [equippingAvatarId, setEquippingAvatarId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const [isEditingUsername, setIsEditingUsername] = useState<boolean>(false);
  const [usernameDraft, setUsernameDraft] = useState<string>('');
  const [savingUsername, setSavingUsername] = useState<boolean>(false);

  const isSelf = Boolean(
    currentUser &&
      (!username ||
        currentUser.username.toLowerCase() === username.toLowerCase() ||
        (profileData && profileData.userId === currentUser.id))
  );
  const targetUsername = isSelf ? currentUser?.username || '' : username || '';

  useEffect(() => {
    if (!isOpen) {
      setFeedback(null);
      setIsEditingUsername(false);
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen || !targetUsername) return;

    // If the logged-in user just renamed themselves while viewing their own profile,
    // keep the already-loaded profile data & success toast visible without flashing a spinner.
    if (isSelf && profileData && profileData.userId === currentUser?.id && profileData.username === targetUsername) {
      return;
    }

    let isMounted = true;
    setLoading(true);
    setFeedback(null);
    setIsEditingUsername(false);

    api.profile
      .get(targetUsername)
      .then((res) => {
        if (!isMounted) return;
        setProfileData(res.profile);
      })
      .catch((err) => {
        console.error('Failed to load profile:', err);
      })
      .finally(() => {
        if (isMounted) setLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [isOpen, targetUsername]);

  const handleStartEditUsername = () => {
    setUsernameDraft(targetUsername);
    setFeedback(null);
    setIsEditingUsername(true);
  };

  const handleCancelEditUsername = () => {
    setIsEditingUsername(false);
    setUsernameDraft(targetUsername);
    setFeedback(null);
  };

  const handleSaveUsername = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = usernameDraft.trim();
    if (!cleaned) return;
    if (cleaned === targetUsername) {
      setIsEditingUsername(false);
      return;
    }

    try {
      setSavingUsername(true);
      setFeedback(null);
      const updatedUser = await updateUsername(cleaned);
      setProfileData((prev: any) => (prev ? { ...prev, username: updatedUser.username } : prev));
      setIsEditingUsername(false);
      setFeedback({ type: 'success', text: `Username updated to ${updatedUser.username}!` });
    } catch (err: any) {
      setFeedback({ type: 'error', text: err.message || 'Failed to update username.' });
    } finally {
      setSavingUsername(false);
    }
  };

  const handleEquipAvatar = async (avatarId: string) => {
    try {
      setEquippingAvatarId(avatarId);
      await api.profile.updateAvatar(avatarId);
      await refreshUser();
      setFeedback({ type: 'success', text: 'Cosmetic avatar equipped successfully!' });
      if (profileData) {
        setProfileData({ ...profileData, avatarId });
      }
    } catch (err: any) {
      setFeedback({ type: 'error', text: err.message || 'Failed to equip avatar.' });
    } finally {
      setEquippingAvatarId(null);
    }
  };

  if (!isOpen) return null;

  const currentTierConfig = profileData
    ? RANK_TIER_CONFIGS[profileData.currentRank.tier as AcademicRankTier]
    : null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2.5 sm:p-6 bg-[#03050A]/85 backdrop-blur-xl animate-fadeIn">
      <div className="relative w-full max-w-2xl max-h-[92dvh] obsidian-panel rounded-3xl p-4 sm:p-8 shadow-obsidian flex flex-col space-y-4 sm:space-y-5 overflow-hidden">
        <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-amber-300 via-violet-500 to-cyan-400" />
        {/* Modal Header */}
        <div className="flex items-start justify-between gap-3 border-b border-white/[0.08] pb-4">
          <div className="flex items-center gap-3 min-w-0 flex-1">
            <div className="w-12 h-12 shrink-0 rounded-2xl bg-gradient-to-tr from-amber-300 to-violet-500 flex items-center justify-center text-slate-950 shadow-glowGold font-mono font-black text-lg">
              {(isEditingUsername ? usernameDraft.trim() || targetUsername : targetUsername)
                .slice(0, 2)
                .toUpperCase()}
            </div>
            <div className="min-w-0 flex-1">
              {isSelf && isEditingUsername ? (
                <form onSubmit={handleSaveUsername} className="space-y-1">
                  <div className="flex items-center gap-1.5 flex-wrap sm:flex-nowrap">
                    <input
                      type="text"
                      value={usernameDraft}
                      onChange={(e) => setUsernameDraft(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Escape') handleCancelEditUsername();
                      }}
                      maxLength={20}
                      autoFocus
                      disabled={savingUsername}
                      placeholder="New username"
                      aria-label="New username"
                      className="w-full sm:w-52 px-3 py-1.5 rounded-xl bg-slate-950/90 border border-amber-400/50 text-sm font-bold text-white placeholder:text-slate-500 focus:outline-none focus:border-amber-300"
                    />
                    <button
                      type="submit"
                      disabled={savingUsername || usernameDraft.trim().length < 3}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-amber-400 hover:bg-amber-300 disabled:opacity-50 text-slate-950 text-xs font-black transition-all cursor-pointer shrink-0"
                    >
                      <Check className="w-3.5 h-3.5" />
                      <span>{savingUsername ? 'Saving…' : 'Save'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleCancelEditUsername}
                      disabled={savingUsername}
                      className="inline-flex items-center justify-center p-1.5 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] text-slate-300 hover:text-white transition-all cursor-pointer shrink-0"
                      title="Cancel"
                      aria-label="Cancel username edit"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                  <p className="text-[10px] font-mono text-slate-400">
                    3–20 chars · letters, numbers &amp; underscores only
                  </p>
                </form>
              ) : (
                <>
                  <div className="flex items-center gap-2 flex-wrap">
                    <h2 className="text-xl sm:text-2xl font-display font-bold text-white truncate">
                      {targetUsername}
                    </h2>
                    {isSelf && (
                      <button
                        type="button"
                        onClick={handleStartEditUsername}
                        title="Edit username"
                        aria-label="Edit username"
                        className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-white/[0.06] hover:bg-amber-400/15 border border-white/[0.08] hover:border-amber-400/40 text-[11px] font-bold text-slate-300 hover:text-amber-300 transition-all cursor-pointer"
                      >
                        <Pencil className="w-3 h-3" />
                        <span className="hidden sm:inline">Edit</span>
                      </button>
                    )}
                    <span className="px-2.5 py-0.5 rounded-full text-[11px] font-mono font-bold bg-amber-400/15 text-amber-300 border border-amber-400/30">
                      LVL {profileData?.accountLevel || 1}
                    </span>
                  </div>
                  <p className="text-xs text-slate-400 font-mono">
                    Lifetime XP: {profileData?.lifetimeXp?.toLocaleString() || 0} XP
                  </p>
                </>
              )}
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-white/[0.08] transition-all cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation Tabs */}
        <div className="flex items-center gap-1.5 sm:gap-2 obsidian-inset p-1 sm:p-1.5 rounded-2xl text-[11px] sm:text-xs font-bold">
          <button
            onClick={() => setActiveTab('OVERVIEW')}
            className={`flex-1 py-2 px-1.5 rounded-xl transition-all flex items-center justify-center gap-1.5 whitespace-nowrap ${
              activeTab === 'OVERVIEW'
                ? 'bg-gradient-to-r from-accent-primary to-accent-secondary text-slate-950 shadow-md font-black'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <User className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
            <span className="sm:hidden">Overview</span>
            <span className="hidden sm:inline">Career Overview</span>
          </button>

          {isSelf && (
            <button
              onClick={() => setActiveTab('LOCKER')}
              className={`flex-1 py-2 px-1.5 rounded-xl transition-all flex items-center justify-center gap-1.5 whitespace-nowrap ${
                activeTab === 'LOCKER'
                  ? 'bg-gradient-to-r from-accent-primary to-accent-secondary text-slate-950 shadow-md font-black'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Palette className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
              <span className="sm:hidden">Locker</span>
              <span className="hidden sm:inline">Cosmetics Locker</span>
            </button>
          )}

          <button
            onClick={() => setActiveTab('HISTORY')}
            className={`flex-1 py-2 px-1.5 rounded-xl transition-all flex items-center justify-center gap-1.5 whitespace-nowrap ${
              activeTab === 'HISTORY'
                ? 'bg-gradient-to-r from-accent-primary to-accent-secondary text-slate-950 shadow-md font-black'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <History className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
            <span className="sm:hidden">History</span>
            <span className="hidden sm:inline">Match History</span>
          </button>
        </div>

        {feedback && (
          <div
            className={`p-2.5 rounded-xl text-xs font-semibold border text-center animate-fadeIn ${
              feedback.type === 'error'
                ? 'bg-rose-500/15 border-rose-500/35 text-rose-300'
                : 'bg-emerald-500/15 border-emerald-500/30 text-emerald-400'
            }`}
          >
            {feedback.text}
          </div>
        )}

        {/* Tab Content Container */}
        <div className="flex-1 overflow-y-auto pr-1 space-y-4">
          {loading ? (
            <div className="py-20 text-center text-slate-400 font-mono text-xs">
              Loading scholar dossier...
            </div>
          ) : !profileData ? (
            <div className="py-20 text-center text-slate-400">Scholar profile not found.</div>
          ) : (
            <>
              {/* TAB 1: OVERVIEW */}
              {activeTab === 'OVERVIEW' && (
                <div className="space-y-4">
                  {/* Competitive Standings per Game (Shared Website Account) */}
                  <div className="bg-card border border-slate-800 rounded-2xl p-4 sm:p-5 space-y-4">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800 pb-3">
                      <span className="text-[11px] font-mono uppercase tracking-wider text-slate-400 font-bold">
                        Arcade Competitive Standings
                      </span>
                      <div className="text-left sm:text-right">
                        <span className="text-[10px] font-mono uppercase text-slate-500 font-bold mr-2">
                          Peak Standing:
                        </span>
                        <span className="text-xs font-bold text-accent-secondary">
                          {profileData.highestRank.highestTier}
                          {profileData.highestRank.highestScientistPoints > 0 &&
                            ` (${profileData.highestRank.highestScientistPoints} SP)`}
                        </span>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-3 space-y-2">
                        <span className="text-[10px] font-mono font-black uppercase tracking-wider text-cyan-400 block">
                          WordChain Rank
                        </span>
                        <RankEmblem
                          tier={profileData.gameRanks?.WORDCHAIN?.tier || profileData.currentRank.tier}
                          division={profileData.gameRanks?.WORDCHAIN?.division ?? profileData.currentRank.division}
                          scientistPoints={
                            profileData.gameRanks?.WORDCHAIN?.scientistPoints ?? profileData.currentRank.scientistPoints
                          }
                          size="sm"
                        />
                      </div>

                      <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-3 space-y-2">
                        <span className="text-[10px] font-mono font-black uppercase tracking-wider text-amber-400 block">
                          MathBlitz Rank
                        </span>
                        <RankEmblem
                          tier={profileData.gameRanks?.MATHRACE?.tier || 'NURSERY'}
                          division={profileData.gameRanks?.MATHRACE?.division ?? 3}
                          scientistPoints={profileData.gameRanks?.MATHRACE?.scientistPoints ?? 0}
                          size="sm"
                        />
                      </div>

                      <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-3 space-y-2">
                        <span className="text-[10px] font-mono font-black uppercase tracking-wider text-emerald-400 block">
                          Chess Rank
                        </span>
                        <RankEmblem
                          tier={profileData.gameRanks?.CHESS?.tier || 'NURSERY'}
                          division={profileData.gameRanks?.CHESS?.division ?? 3}
                          scientistPoints={profileData.gameRanks?.CHESS?.scientistPoints ?? 0}
                          size="sm"
                        />
                      </div>

                      <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-3 space-y-2">
                        <span className="text-[10px] font-mono font-black uppercase tracking-wider text-violet-400 block">
                          TriviaLab Rank
                        </span>
                        <RankEmblem
                          tier={profileData.gameRanks?.TRIVIA?.tier || 'NURSERY'}
                          division={profileData.gameRanks?.TRIVIA?.division ?? 3}
                          scientistPoints={profileData.gameRanks?.TRIVIA?.scientistPoints ?? 0}
                          size="sm"
                        />
                      </div>

                      <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-3 space-y-2">
                        <span className="text-[10px] font-mono font-black uppercase tracking-wider text-fuchsia-400 block">
                          Guess The Lyrics Rank
                        </span>
                        <RankEmblem
                          tier={profileData.gameRanks?.LYRICS?.tier || 'NURSERY'}
                          division={profileData.gameRanks?.LYRICS?.division ?? 3}
                          scientistPoints={profileData.gameRanks?.LYRICS?.scientistPoints ?? 0}
                          size="sm"
                        />
                      </div>

                      <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-3 space-y-2">
                        <span className="text-[10px] font-mono font-black uppercase tracking-wider text-orange-400 block">
                          MindDodge Rank
                        </span>
                        <RankEmblem
                          tier={profileData.gameRanks?.NOREPEAT?.tier || 'NURSERY'}
                          division={profileData.gameRanks?.NOREPEAT?.division ?? 3}
                          scientistPoints={profileData.gameRanks?.NOREPEAT?.scientistPoints ?? 0}
                          size="sm"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Career Stats 2x3 Grid */}
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                    <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-3.5 space-y-1">
                      <span className="text-[10px] uppercase font-mono text-slate-500 font-bold">
                        Matches Played
                      </span>
                      <p className="text-xl font-black text-white font-mono">
                        {profileData.totalMatches}
                      </p>
                    </div>

                    <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-3.5 space-y-1">
                      <span className="text-[10px] uppercase font-mono text-slate-500 font-bold">
                        Total Victories
                      </span>
                      <p className="text-xl font-black text-amber-400 font-mono">
                        {profileData.totalWins}
                      </p>
                    </div>

                    <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-3.5 space-y-1">
                      <span className="text-[10px] uppercase font-mono text-slate-500 font-bold">
                        Win Rate
                      </span>
                      <p className="text-xl font-black text-emerald-400 font-mono">
                        {profileData.winRate}%
                      </p>
                    </div>

                    <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-3.5 space-y-1">
                      <span className="text-[10px] uppercase font-mono text-slate-500 font-bold">
                        Words Submitted
                      </span>
                      <p className="text-xl font-black text-indigo-400 font-mono">
                        {profileData.totalWordsPlayed}
                      </p>
                    </div>

                    <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-3.5 space-y-1 sm:col-span-2">
                      <span className="text-[10px] uppercase font-mono text-slate-500 font-bold">
                        Longest Word Played
                      </span>
                      <p className="text-lg font-black text-slate-200 font-mono tracking-wider">
                        {profileData.longestWord || '—'}
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 2: COSMETICS LOCKER */}
              {activeTab === 'LOCKER' && isSelf && (
                <div className="space-y-3">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {COSMETIC_AVATARS.map((avatar) => {
                      const isUnlocked = profileData.accountLevel >= avatar.requiredAccountLevel;
                      const isEquipped = profileData.avatarId === avatar.id;

                      return (
                        <div
                          key={avatar.id}
                          className={`p-4 rounded-2xl border transition-all flex items-center justify-between gap-3 ${
                            isEquipped
                              ? 'bg-accent-primary/10 border-accent-primary shadow-glow'
                              : isUnlocked
                              ? 'bg-card border-slate-800 hover:border-slate-700'
                              : 'bg-slate-950/40 border-slate-850 opacity-60'
                          }`}
                        >
                          <div className="flex items-center gap-3">
                            <div
                              className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold text-xs ${
                                isEquipped
                                  ? 'bg-accent-primary text-white shadow-md'
                                  : isUnlocked
                                  ? 'bg-slate-800 text-accent-secondary'
                                  : 'bg-slate-900 text-slate-500'
                              }`}
                            >
                              {avatar.id === 'avatar_default_01' && <GraduationCap className="w-5 h-5" />}
                              {avatar.id === 'avatar_scholar_05' && <Award className="w-5 h-5" />}
                              {avatar.id === 'avatar_honor_10' && <BookOpen className="w-5 h-5" />}
                              {avatar.id === 'avatar_master_20' && <Scroll className="w-5 h-5" />}
                              {avatar.id === 'avatar_legend_30' && <Compass className="w-5 h-5" />}
                              {avatar.id === 'avatar_quantum_50' && <Zap className="w-5 h-5" />}
                            </div>

                            <div>
                              <div className="font-bold text-sm text-white">{avatar.name}</div>
                              <span className="text-[11px] text-slate-400 font-mono">
                                {avatar.title}
                              </span>
                            </div>
                          </div>

                          <div>
                            {isEquipped ? (
                              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-accent-primary text-white shadow-md">
                                <Check className="w-3 h-3" /> Active
                              </span>
                            ) : isUnlocked ? (
                              <button
                                onClick={() => handleEquipAvatar(avatar.id)}
                                disabled={equippingAvatarId === avatar.id}
                                className="px-3 py-1.5 rounded-xl text-xs font-bold bg-slate-800 hover:bg-accent-primary text-slate-200 hover:text-white transition-all"
                              >
                                Equip
                              </button>
                            ) : (
                              <div className="flex items-center gap-1 text-[11px] font-mono text-slate-500">
                                <Lock className="w-3 h-3" /> Lvl {avatar.requiredAccountLevel}
                              </div>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* TAB 3: MATCH HISTORY */}
              {activeTab === 'HISTORY' && (
                <div className="space-y-2">
                  {profileData.matchHistory.length === 0 ? (
                    <div className="py-16 text-center text-slate-400 text-xs font-mono">
                      No completed matches recorded yet.
                    </div>
                  ) : (
                    profileData.matchHistory.map((m: any, idx: number) => {
                      const isVictory = m.placement === 1;

                      return (
                        <div
                          key={m.matchId || idx}
                          className="bg-card border border-slate-800 rounded-xl p-3 flex items-center justify-between text-xs"
                        >
                          <div className="flex items-center gap-3">
                            <span
                              className={`w-6 h-6 rounded-lg flex items-center justify-center font-mono font-bold text-xs ${
                                isVictory
                                  ? 'bg-amber-400 text-slate-950 font-black'
                                  : 'bg-slate-800 text-slate-400'
                              }`}
                            >
                              #{m.placement || '—'}
                            </span>

                            <div>
                              <div className="flex items-center gap-2 font-bold text-white">
                                <span
                                  className={`px-1.5 py-0.5 rounded text-[9px] font-mono font-black uppercase ${
                                    m.gameType === 'MATHRACE'
                                      ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                                      : m.gameType === 'CHESS'
                                      ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                                      : m.gameType === 'TRIVIA'
                                      ? 'bg-violet-500/20 text-violet-300 border border-violet-500/30'
                                      : m.gameType === 'LYRICS'
                                      ? 'bg-fuchsia-500/20 text-fuchsia-300 border border-fuchsia-500/30'
                                      : m.gameType === 'NOREPEAT'
                                      ? 'bg-orange-500/20 text-orange-300 border border-orange-500/30'
                                      : 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/30'
                                  }`}
                                >
                                  {m.gameType === 'MATHRACE'
                                    ? 'MathBlitz'
                                    : m.gameType === 'CHESS'
                                    ? 'Chess'
                                    : m.gameType === 'TRIVIA'
                                    ? 'TriviaLab'
                                    : m.gameType === 'LYRICS'
                                    ? 'Lyrics'
                                    : m.gameType === 'NOREPEAT'
                                    ? 'MindDodge'
                                    : 'WordChain'}
                                </span>
                                <span>{m.gameMode}</span>
                                {isVictory && <Crown className="w-3 h-3 text-amber-400 fill-current" />}
                              </div>
                              <span className="text-[11px] text-slate-400 font-mono">
                                {m.gameType === 'MATHRACE'
                                  ? `${m.wordsSubmitted} pts scored`
                                  : m.gameType === 'CHESS'
                                  ? `${m.wordsSubmitted} moves played`
                                  : m.gameType === 'NOREPEAT'
                                  ? `${m.wordsSubmitted} levels survived`
                                  : `${m.wordsSubmitted} words submitted`}
                              </span>
                            </div>
                          </div>

                          <div className="text-right font-mono">
                            {m.rankExpChange !== 0 && (
                              <span
                                className={`font-bold block ${
                                  m.rankExpChange > 0 ? 'text-emerald-400' : 'text-rose-400'
                                }`}
                              >
                                {m.rankExpChange > 0 ? `+${m.rankExpChange}` : m.rankExpChange} EXP
                              </span>
                            )}
                            {m.scientistPointsChange !== 0 && (
                              <span
                                className={`font-bold block ${
                                  m.scientistPointsChange > 0 ? 'text-emerald-400' : 'text-rose-400'
                                }`}
                              >
                                {m.scientistPointsChange > 0
                                  ? `+${m.scientistPointsChange}`
                                  : m.scientistPointsChange}{' '}
                                SP
                              </span>
                            )}
                            <span className="text-[10px] text-slate-500">
                              +{m.accountXpEarned} XP
                            </span>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};
