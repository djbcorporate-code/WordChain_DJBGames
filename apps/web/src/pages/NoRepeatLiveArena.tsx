import {
  NOREPEAT_CATEGORIES,
  NOREPEAT_DEFAULT_SETTINGS,
  NOREPEAT_PREP_COUNTDOWN_SEC,
  NoRepeatPlayerInGame,
} from '@wordchain/shared';
import {
  Bot,
  CheckCircle2,
  Clock,
  Crown,
  Flame,
  Heart,
  Lock,
  LogOut,
  RotateCcw,
  Send,
  ShieldAlert,
  Sparkles,
  Trophy,
  Users,
  Volume2,
  VolumeX,
  Zap,
} from 'lucide-react';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ProbeMood } from '../components/norepeat/GhostProbeMascot.js';
import {
  CircularTimerRing,
  DecryptWordText,
  MindDodgeDiveChart,
} from '../components/norepeat/MindDodgeDiveChart.js';
import { getDepthGainForRarity } from '../components/norepeat/mindDodgeDepth.js';
import {
  MindDodgeVaultStage,
  RivalDepthMarker,
} from '../components/norepeat/MindDodgeVaultStage.js';
import {
  NoRepeatAnswerSheet,
  NoRepeatReviewEntry,
} from '../components/norepeat/NoRepeatAnswerSheet.js';
import { RankEmblem } from '../components/RankEmblem.js';
import { OpenMicControlBar } from '../components/voice/OpenMicControlBar.js';
import { useAuth } from '../context/AuthContext.js';
import { useNoRepeatGame } from '../context/NoRepeatGameContext.js';
import { soundManager } from '../utils/sound.js';

export const NoRepeatLiveArena: React.FC = () => {
  const { user } = useAuth();
  const {
    noRepeatRoom,
    countdownRemaining,
    submitFeedback,
    lastRoundResult,
    matchEnded,
    submitAnswer,
    joinQueue,
    leaveRoom,
    resetRematch,
    clearFeedback,
  } = useNoRepeatGame();

  const [inputValue, setInputValue] = useState('');
  const [timeLeftMs, setTimeLeftMs] = useState(0);
  const [typingActive, setTypingActive] = useState(false);
  const [isDivingBetweenLevels, setIsDivingBetweenLevels] = useState(false);
  const [deflectPulse, setDeflectPulse] = useState(false);
  const [isMuted, setIsMuted] = useState(() => soundManager.getMuted());
  const inputRef = useRef<HTMLInputElement>(null);
  const prevLevelRef = useRef<number>(0);
  const lastPrepTickRef = useRef<number>(0);
  const typingTimerRef = useRef<number | null>(null);

  const roundState = noRepeatRoom?.roundState;
  const me = noRepeatRoom?.players.find((p) => p.userId === user?.id);
  const isHost = Boolean(noRepeatRoom && user && noRepeatRoom.hostUserId === user.id);

  // Sync smooth countdown from server deadline
  useEffect(() => {
    if (!roundState) return;
    const offset = Date.now() - roundState.serverNowUtc;
    const localDeadline = roundState.phaseDeadlineUtc + offset;

    const update = () => {
      setTimeLeftMs(Math.max(0, localDeadline - Date.now()));
    };
    update();
    const interval = setInterval(update, 50);
    return () => clearInterval(interval);
  }, [roundState?.level, roundState?.phase, roundState?.phaseDeadlineUtc, roundState?.serverNowUtc]);

  // Brief hyperspeed dive animation on new level + auto-focus input once PROMPT typing unlocks
  useEffect(() => {
    if (!roundState || (roundState.phase !== 'PREP' && roundState.phase !== 'PROMPT')) return;

    let tDive: number | undefined;
    if (roundState.level > prevLevelRef.current) {
      prevLevelRef.current = roundState.level;
      setInputValue('');
      setIsDivingBetweenLevels(true);
      soundManager.playMindDodgeDive();
      tDive = window.setTimeout(() => setIsDivingBetweenLevels(false), 540);
    }

    let tFocus: number | undefined;
    if (roundState.phase === 'PROMPT') {
      soundManager.playMindDodgeDecryptTick();
      tFocus = window.setTimeout(() => inputRef.current?.focus(), 60);
    }

    return () => {
      if (tFocus) window.clearTimeout(tFocus);
      if (tDive) window.clearTimeout(tDive);
    };
  }, [roundState?.level, roundState?.phase]);

  // Subtle tick sound during 3-second pre-typing PREP countdown
  useEffect(() => {
    if (roundState?.phase !== 'PREP') {
      lastPrepTickRef.current = 0;
      return;
    }
    const secInt = Math.ceil(timeLeftMs / 1000);
    if (secInt >= 1 && secInt !== lastPrepTickRef.current) {
      lastPrepTickRef.current = secInt;
      soundManager.playTimerTick();
    }
  }, [roundState?.phase, timeLeftMs]);

  // Trigger probe deflect wobble when an invalid answer is rejected
  useEffect(() => {
    if (submitFeedback && !submitFeedback.accepted) {
      setDeflectPulse(true);
      const t = window.setTimeout(() => setDeflectPulse(false), 360);
      return () => window.clearTimeout(t);
    }
  }, [submitFeedback]);

  // Play thematic MindDodge SFX when a round reveals
  useEffect(() => {
    if (!lastRoundResult || !user) return;
    const myOutcome = lastRoundResult.outcomes.find((o) => o.userId === user.id);
    if (!myOutcome || myOutcome.status === 'ELIMINATED') return;
    if (myOutcome.status === 'SAFE') {
      soundManager.playMindDodgeSafe(myOutcome.rarity || 'COMMON');
    } else if (myOutcome.lostLife) {
      soundManager.playMindDodgeLaserHit();
    }
  }, [lastRoundResult?.level, user?.id]);

  useEffect(() => {
    return () => {
      if (typingTimerRef.current) window.clearTimeout(typingTimerRef.current);
    };
  }, []);

  const sortedPlayers = useMemo(() => {
    if (!noRepeatRoom) return [] as NoRepeatPlayerInGame[];
    return [...noRepeatRoom.players].sort((a, b) => {
      if (a.isAlive !== b.isAlive) return a.isAlive ? -1 : 1;
      if (b.lives !== a.lives) return b.lives - a.lives;
      return b.score - a.score;
    });
  }, [noRepeatRoom]);

  // Compute cumulative depth per player from roundHistory for the shared vertical shaft ruler
  const playerDepthMap = useMemo(() => {
    const map = new Map<string, number>();
    const historySource = matchEnded?.roundHistory || noRepeatRoom?.roundHistory || [];
    for (const r of historySource) {
      for (const o of r.outcomes) {
        if (o.status === 'SAFE') {
          map.set(o.userId, (map.get(o.userId) || 0) + getDepthGainForRarity(o.rarity));
        }
      }
    }
    return map;
  }, [matchEnded?.roundHistory, noRepeatRoom?.roundHistory]);

  const rivalMarkers: RivalDepthMarker[] = useMemo(() => {
    if (!noRepeatRoom || !user) return [];
    return noRepeatRoom.players.map((p) => ({
      userId: p.userId,
      username: p.username,
      depthMeters: playerDepthMap.get(p.userId) || 0,
      isAlive: p.isAlive,
      isMe: p.userId === user.id,
    }));
  }, [noRepeatRoom, user, playerDepthMap]);

  const reviewEntries: NoRepeatReviewEntry[] = useMemo(() => {
    const historySource = matchEnded?.roundHistory || noRepeatRoom?.roundHistory || [];
    return historySource.map((r) => {
      const myOutcome = r.outcomes.find((o) => o.userId === user?.id);
      return {
        level: r.level,
        category: r.category,
        promptText: r.promptText,
        systemWord: r.systemWord,
        systemWordRarity: r.systemWordRarity,
        playerAnswer: myOutcome?.matchedCanonical ?? null,
        playerRarity: myOutcome?.rarity ?? null,
        status: myOutcome?.status ?? 'ELIMINATED',
        pointsAwarded: myOutcome?.pointsAwarded ?? 0,
        allValidAnswers: r.allValidAnswers,
      };
    });
  }, [matchEnded?.roundHistory, noRepeatRoom?.roundHistory, user?.id]);

  if (!noRepeatRoom || !user) return null;

  const myDepthMeters = playerDepthMap.get(user.id) || 0;

  // COUNTDOWN OVERLAY
  if (noRepeatRoom.status === 'COUNTDOWN') {
    return (
      <div className="min-h-[100dvh] w-full flex items-center justify-center px-4 bg-[#05070E]">
        <div className="w-full max-w-md rounded-3xl obsidian-panel p-8 text-center space-y-5 animate-fadeIn">
          <span className="text-[11px] font-mono font-bold uppercase tracking-[0.22em] text-orange-400">
            MindDodge · Do Not Repeat The Same Word As Mine
          </span>
          <div className="text-7xl font-mono font-black text-white tabular-nums drop-shadow-[0_0_28px_rgba(251,146,60,0.45)]">
            {countdownRemaining ?? 3}
          </div>
          <p className="text-xs sm:text-sm text-slate-400">
            3 lives each · {NOREPEAT_PREP_COUNTDOWN_SEC}s read countdown per hint · Clock starts at {noRepeatRoom.settings.initialTimerSec}s and drops 1s per level. Acronyms &amp; shortcuts accepted!
          </p>
        </div>
      </div>
    );
  }

  // MATCH FINISHED PODIUM SCREEN
  if (noRepeatRoom.status === 'FINISHED' || matchEnded) {
    const standings = matchEnded?.standings || sortedPlayers;
    const winner = standings[0];
    const myDelta = matchEnded?.deltas?.[user.id];

    return (
      <div className="min-h-[100dvh] w-full min-w-0 max-w-5xl mx-auto px-3 sm:px-6 py-5 sm:py-8 space-y-6 animate-fadeIn">
        <div className="rounded-3xl obsidian-panel overflow-hidden">
          <div className="h-[3px] w-full bg-gradient-to-r from-orange-400 via-rose-500 to-lime-400" />
          <div className="p-5 sm:p-8 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <span className="text-[10px] font-mono font-bold uppercase tracking-[0.2em] text-orange-400 inline-flex items-center gap-1.5">
                  <Trophy className="w-3.5 h-3.5" />
                  {noRepeatRoom.mode} Match Complete · {reviewEntries.length} Levels · Your Depth −
                  {myDepthMeters.toLocaleString()}m
                </span>
                <h1 className="text-2xl sm:text-3xl font-display font-bold text-white">
                  {matchEnded?.isDraw
                    ? 'Match Draw!'
                    : winner?.userId === user.id
                    ? 'Victory! You Outsmarted the Oracle'
                    : `${winner?.username || 'Champion'} Wins Last One Standing!`}
                </h1>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                {noRepeatRoom.mode === 'PRIVATE' ? (
                  isHost && (
                    <button
                      type="button"
                      onClick={resetRematch}
                      className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-orange-500 to-rose-500 hover:from-orange-400 hover:to-rose-400 text-slate-950 font-black text-xs uppercase tracking-wider inline-flex items-center gap-1.5 shadow-lg shadow-orange-500/25 cursor-pointer"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>Play Again</span>
                    </button>
                  )
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      const nextMode = noRepeatRoom.mode;
                      const nextCategory = noRepeatRoom.settings.category;
                      leaveRoom();
                      window.setTimeout(() => joinQueue(nextMode, nextCategory), 120);
                    }}
                    className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-orange-500 to-rose-500 hover:from-orange-400 hover:to-rose-400 text-slate-950 font-black text-xs uppercase tracking-wider inline-flex items-center gap-1.5 shadow-lg shadow-orange-500/25 cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Play Again</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={leaveRoom}
                  className="px-4 py-2.5 rounded-xl border border-white/[0.12] bg-white/[0.05] hover:bg-white/[0.1] text-xs font-bold text-slate-200 hover:text-white inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Leave Arena</span>
                </button>
              </div>
            </div>

            {/* Academic Rank & XP Delta Banner */}
            {myDelta && (
              <div className="rounded-2xl obsidian-inset p-4 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <RankEmblem
                    tier={myDelta.newTier}
                    division={myDelta.newDivision}
                    scientistPoints={myDelta.newScientistPoints}
                    size="sm"
                  />
                  <div className="text-xs">
                    <span className="text-slate-400 block">Match Rewards</span>
                    <span className="font-mono font-bold text-amber-300">
                      +{myDelta.accountXpEarned || 0} Account XP
                    </span>
                    {myDelta.expChange !== 0 && (
                      <span
                        className={`ml-2 font-mono font-bold ${
                          myDelta.expChange > 0 ? 'text-lime-300' : 'text-rose-400'
                        }`}
                      >
                        ({myDelta.expChange > 0 ? '+' : ''}
                        {myDelta.expChange} Rank EXP)
                      </span>
                    )}
                  </div>
                </div>
                {myDelta.promoted && (
                  <span className="px-3 py-1 rounded-full bg-lime-500/20 border border-lime-400/40 text-lime-200 text-xs font-black uppercase">
                    Promoted!
                  </span>
                )}
              </div>
            )}

            {/* Final Standings Table */}
            <div className="space-y-2.5">
              {standings.map((p, idx) => {
                const isMe = p.userId === user.id;
                const isBot = p.userId.startsWith('guest-bot-');
                const pDepth = playerDepthMap.get(p.userId) || 0;
                return (
                  <div
                    key={p.userId}
                    className={`rounded-2xl px-4 py-3 border flex items-center justify-between gap-3 ${
                      isMe
                        ? 'bg-orange-500/12 border-orange-400/45'
                        : 'bg-white/[0.03] border-white/[0.07]'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span
                        className={`w-8 h-8 rounded-xl font-mono font-black text-xs flex items-center justify-center shrink-0 ${
                          idx === 0
                            ? 'bg-amber-400 text-slate-950'
                            : idx === 1
                            ? 'bg-slate-300 text-slate-950'
                            : idx === 2
                            ? 'bg-orange-500 text-white'
                            : 'bg-white/[0.07] text-slate-400'
                        }`}
                      >
                        #{idx + 1}
                      </span>
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5 font-bold text-sm text-white truncate">
                          {idx === 0 && <Crown className="w-4 h-4 text-amber-400 shrink-0" />}
                          {isBot && <Bot className="w-3.5 h-3.5 text-cyan-300 shrink-0" />}
                          <span className="truncate">{p.username}</span>
                          {isMe && (
                            <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-orange-500/20 text-orange-200 uppercase">
                              You
                            </span>
                          )}
                        </div>
                        <div className="text-[11px] font-mono text-slate-400 flex flex-wrap items-center gap-2">
                          <span>−{pDepth}m</span>
                          <span>·</span>
                          <span>Survived {p.levelsSurvived} lvls</span>
                          <span>·</span>
                          <span>
                            {p.lives}/{p.maxLives} ❤️
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      <span className="font-mono font-black text-base sm:text-lg text-amber-300 block">
                        {p.score.toLocaleString()}
                      </span>
                      <span className="text-[10px] font-mono uppercase text-slate-500">PTS</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        <MindDodgeDiveChart entries={reviewEntries} totalDepth={myDepthMeters} />
        <NoRepeatAnswerSheet entries={reviewEntries} />
      </div>
    );
  }

  // LIVE IN-PROGRESS SCREEN
  const isPrepPhase = roundState?.phase === 'PREP';
  const isPromptPhase = roundState?.phase === 'PROMPT';
  const isRevealPhase = roundState?.phase === 'REVEAL' && Boolean(lastRoundResult);
  const prepDurationSec = roundState?.prepDurationSec || NOREPEAT_PREP_COUNTDOWN_SEC;
  const prepSecInt = isPrepPhase ? Math.max(1, Math.ceil(timeLeftMs / 1000)) : null;
  const timeLeftSec = Math.max(0, timeLeftMs / 1000);
  const totalPhaseMs = isPrepPhase
    ? prepDurationSec * 1000
    : isPromptPhase
    ? (roundState?.durationSec || NOREPEAT_DEFAULT_SETTINGS.initialTimerSec) * 1000
    : lastRoundResult?.nextLevelDelayMs || 3500;
  const timerPercent = Math.max(0, Math.min(100, (timeLeftMs / totalPhaseMs) * 100));
  const isUrgent = isPromptPhase && timeLeftSec <= 4;
  const catMeta = roundState
    ? NOREPEAT_CATEGORIES.find((c) => c.id === roundState.category)
    : undefined;
  const aliveCount = noRepeatRoom.players.filter((p) => p.isAlive).length;
  const myRevealOutcome = lastRoundResult?.outcomes.find((o) => o.userId === user.id);

  const probeMood: ProbeMood = isRevealPhase && myRevealOutcome
    ? myRevealOutcome.status === 'SAFE'
      ? 'SAFE'
      : myRevealOutcome.status === 'REPEATED'
      ? 'REPEATED'
      : myRevealOutcome.status === 'TIMEOUT'
      ? 'TIMEOUT'
      : 'IDLE'
    : isDivingBetweenLevels
    ? 'DESCENDING'
    : deflectPulse
    ? 'DEFLECT'
    : me?.hasLockedAnswer && isPromptPhase
    ? 'LOCKED'
    : isUrgent
    ? 'URGENT'
    : 'IDLE';

  const handleInputChange = (val: string) => {
    setInputValue(val);
    if (submitFeedback && !submitFeedback.accepted) clearFeedback();
    setTypingActive(true);
    if (typingTimerRef.current) window.clearTimeout(typingTimerRef.current);
    typingTimerRef.current = window.setTimeout(() => setTypingActive(false), 320);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isPromptPhase || !me?.isAlive || me.hasLockedAnswer) return;
    if (!inputValue.trim()) return;
    submitAnswer(inputValue);
  };

  return (
    <div className="min-h-[100dvh] w-full min-w-0 bg-[#05070E] text-slate-100 flex flex-col relative">
      {isUrgent && me?.isAlive && !me.hasLockedAnswer && (
        <div
          className="pointer-events-none fixed inset-0 z-20 animate-pulse"
          style={{ boxShadow: 'inset 0 0 90px rgba(244, 63, 94, 0.25)' }}
        />
      )}

      {/* Top Arena HUD */}
      <header className="sticky top-0 z-30 w-full border-b border-white/[0.08] bg-[#060913]/95 backdrop-blur-xl">
        <div className="w-full max-w-6xl mx-auto px-3 sm:px-6 h-14 sm:h-16 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 sm:gap-3 min-w-0">
            <span className="px-2.5 py-1 rounded-xl bg-orange-500/15 border border-orange-400/35 text-orange-300 font-mono font-black text-xs shrink-0">
              LVL {roundState?.level || 1}/{roundState?.maxLevels || 20}
            </span>
            <span className="hidden sm:inline-flex items-center gap-1.5 text-xs font-mono text-slate-400">
              <Users className="w-3.5 h-3.5 text-lime-400" />
              {aliveCount}/{noRepeatRoom.players.length} Alive
            </span>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-3 shrink-0">
            {me && (
              <>
                <div className="flex items-center gap-0.5">
                  {Array.from({ length: me.maxLives }).map((_, idx) => (
                    <Heart
                      key={idx}
                      className={`w-4 h-4 ${
                        idx < me.lives ? 'text-rose-500 fill-rose-500' : 'text-slate-700'
                      }`}
                    />
                  ))}
                </div>
                <span className="px-2.5 py-1 rounded-xl bg-white/[0.04] border border-white/[0.08] font-mono font-black text-xs text-amber-300 tabular-nums">
                  {me.score.toLocaleString()}
                </span>
              </>
            )}

            <button
              type="button"
              onClick={() => setIsMuted(soundManager.toggleMute())}
              className="p-2 rounded-xl border border-white/[0.08] bg-white/[0.04] hover:bg-white/[0.09] text-slate-300 cursor-pointer"
              title={isMuted ? 'Unmute Sound FX' : 'Mute Sound FX'}
            >
              {isMuted ? (
                <VolumeX className="w-4 h-4 text-slate-500" />
              ) : (
                <Volume2 className="w-4 h-4 text-orange-300" />
              )}
            </button>

            <button
              type="button"
              onClick={leaveRoom}
              className="p-2 rounded-xl border border-white/[0.1] bg-white/[0.04] hover:bg-rose-500/15 hover:text-rose-300 text-slate-400 transition-colors cursor-pointer"
              title="Leave Match"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      <div className="w-full max-w-6xl mx-auto px-3 sm:px-6 py-4 sm:py-5 flex-1 space-y-4">
        <OpenMicControlBar compact={true} />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* LEFT: Kinetic Vault Stage + Prompt/Reveal Console (8 cols) */}
          <div className="lg:col-span-8 space-y-4 min-w-0">
            <MindDodgeVaultStage
              mood={probeMood}
              depthMeters={myDepthMeters}
              level={roundState?.level ? roundState.level - (isDivingBetweenLevels ? 1 : 0) : 1}
              lastDepthDelta={
                isRevealPhase && myRevealOutcome?.status === 'SAFE'
                  ? getDepthGainForRarity(myRevealOutcome.rarity)
                  : 0
              }
              lastPointsDelta={isRevealPhase ? myRevealOutcome?.pointsAwarded ?? 0 : 0}
              lastRarity={isRevealPhase ? myRevealOutcome?.rarity ?? null : null}
              systemWord={isRevealPhase ? lastRoundResult?.systemWord ?? null : null}
              nextTimerSec={roundState?.durationSec ?? null}
              prepSecondsLeft={isPrepPhase && !isDivingBetweenLevels ? prepSecInt : null}
              typingActive={typingActive}
              rivalMarkers={rivalMarkers}
              compact={true}
            />

            <div className="rounded-3xl obsidian-panel bg-obsidian-grid overflow-hidden">
              <div
                className={`h-1.5 transition-all duration-75 ${
                  isRevealPhase
                    ? 'bg-gradient-to-r from-rose-500 via-orange-400 to-lime-400'
                    : isPrepPhase
                    ? 'bg-gradient-to-r from-cyan-400 via-sky-400 to-cyan-300'
                    : isUrgent
                    ? 'bg-rose-500'
                    : 'bg-gradient-to-r from-orange-400 via-amber-400 to-lime-400'
                }`}
                style={{ width: `${timerPercent}%` }}
              />

              <div className="p-4 sm:p-7 space-y-5">
                <div className="flex items-start justify-between gap-3">
                  <div className="space-y-2 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      {catMeta && (
                        <span
                          className={`px-2.5 py-1 rounded-full text-[10px] font-mono font-bold uppercase border ${catMeta.accentClass}`}
                        >
                          {catMeta.emoji} {catMeta.label}
                        </span>
                      )}
                      {me && me.streak >= 2 && (
                        <span className="px-2.5 py-1 rounded-full text-[10px] font-mono font-bold uppercase bg-amber-500/15 border border-amber-400/35 text-amber-300 inline-flex items-center gap-1">
                          <Flame className="w-3 h-3" /> {me.streak} Streak
                        </span>
                      )}
                    </div>

                    <span
                      className={`text-[10px] font-mono font-bold uppercase tracking-[0.2em] flex items-center gap-1.5 ${
                        isPrepPhase ? 'text-cyan-300' : 'text-orange-400'
                      }`}
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      {isPrepPhase
                        ? `Get Ready · Typing Unlocks in ${prepSecInt}s`
                        : `System Hint · Level ${roundState?.level || 1}`}
                    </span>
                    <h2 className="text-xl sm:text-3xl font-display font-bold text-white leading-snug">
                      {roundState?.promptText}
                    </h2>
                  </div>

                  {isPrepPhase ? (
                    <CircularTimerRing
                      timeLeftSec={timeLeftSec}
                      durationSec={prepDurationSec}
                      isPrep={true}
                      size={70}
                    />
                  ) : isPromptPhase ? (
                    <CircularTimerRing
                      timeLeftSec={timeLeftSec}
                      durationSec={
                        roundState?.durationSec || NOREPEAT_DEFAULT_SETTINGS.initialTimerSec
                      }
                      isUrgent={isUrgent}
                      size={70}
                    />
                  ) : (
                    <div className="px-3 py-1.5 rounded-xl font-mono font-black text-xs border border-orange-400/35 bg-orange-500/10 text-orange-200 inline-flex items-center gap-1.5 tabular-nums shrink-0">
                      <Clock className="w-3.5 h-3.5" />
                      <span>Next {timeLeftSec.toFixed(1)}s</span>
                    </div>
                  )}
                </div>

                {/* PREP / PROMPT PHASE INPUT OR LOCKED STATUS */}
                {(isPrepPhase || isPromptPhase) && (
                  <>
                    {!me?.isAlive ? (
                      <div className="rounded-2xl border border-slate-700/80 bg-black/50 p-4 text-center text-xs text-slate-400">
                        You have 0 lives remaining — spectating surviving probes!
                      </div>
                    ) : me.hasLockedAnswer && isPromptPhase ? (
                      <div className="rounded-2xl border border-cyan-400/40 bg-cyan-950/20 p-4 flex items-center justify-between gap-3">
                        <div className="flex items-center gap-2.5">
                          <CheckCircle2 className="w-5 h-5 text-cyan-300 shrink-0" />
                          <div>
                            <span className="text-xs font-black uppercase tracking-wider text-cyan-200 block">
                              Stealth Answer Locked!
                            </span>
                            <span className="text-xs text-slate-300">
                              {submitFeedback?.matchedCanonical
                                ? `Locked "${submitFeedback.matchedCanonical}"${
                                    submitFeedback.submittedRaw &&
                                    submitFeedback.submittedRaw.toLowerCase() !==
                                      submitFeedback.matchedCanonical.toLowerCase()
                                      ? ` (from "${submitFeedback.submittedRaw}")`
                                      : ''
                                  } — awaiting remaining players for Oracle scan...`
                                : 'Awaiting remaining players for Oracle scan...'}
                            </span>
                          </div>
                        </div>
                      </div>
                    ) : (
                      <form onSubmit={handleSubmit} className="space-y-2.5">
                        {!isPrepPhase &&
                          submitFeedback &&
                          !submitFeedback.accepted &&
                          submitFeedback.reason && (
                            <div className="px-3.5 py-2 rounded-xl bg-amber-500/15 border border-amber-400/40 text-xs font-semibold text-amber-200 flex items-center gap-2">
                              <ShieldAlert className="w-4 h-4 text-amber-400 shrink-0" />
                              <span>{submitFeedback.reason}</span>
                            </div>
                          )}

                        <div
                          className={`flex flex-col sm:flex-row gap-2.5 ${
                            deflectPulse ? 'animate-shake' : ''
                          }`}
                        >
                          <input
                            ref={inputRef}
                            type="text"
                            disabled={isPrepPhase}
                            value={inputValue}
                            onChange={(e) => handleInputChange(e.target.value)}
                            autoComplete="off"
                            autoCorrect="off"
                            spellCheck={false}
                            placeholder={
                              isPrepPhase
                                ? `Read the hint... typing unlocks in ${prepSecInt}s (${
                                    roundState?.durationSec ||
                                    NOREPEAT_DEFAULT_SETTINGS.initialTimerSec
                                  }s clock ready)`
                                : 'Type a valid answer, shortcut, or acronym...'
                            }
                            className={`flex-1 min-w-0 px-4 py-3.5 rounded-2xl border outline-none text-sm sm:text-base font-bold transition-colors ${
                              isPrepPhase
                                ? 'bg-cyan-950/20 border-cyan-400/35 text-cyan-200 placeholder:text-cyan-200/70 cursor-not-allowed'
                                : 'bg-[#05070E]/95 border-white/[0.15] focus:border-orange-400 text-white placeholder:text-slate-500'
                            }`}
                          />
                          <button
                            type="submit"
                            disabled={isPrepPhase}
                            className={`px-6 py-3.5 rounded-2xl font-black uppercase tracking-wider text-xs sm:text-sm inline-flex items-center justify-center gap-2 transition-all shrink-0 ${
                              isPrepPhase
                                ? 'bg-cyan-500/15 border border-cyan-400/40 text-cyan-200 cursor-not-allowed tabular-nums min-w-[118px]'
                                : 'bg-gradient-to-r from-orange-500 to-rose-500 hover:from-orange-400 hover:to-rose-400 text-slate-950 shadow-lg shadow-orange-500/25 active:scale-[0.98] cursor-pointer'
                            }`}
                          >
                            {isPrepPhase ? (
                              <>
                                <Lock className="w-4 h-4" />
                                <span>Wait {prepSecInt}s</span>
                              </>
                            ) : (
                              <>
                                <span>Dive</span>
                                <Send className="w-4 h-4" />
                              </>
                            )}
                          </button>
                        </div>
                      </form>
                    )}
                  </>
                )}

                {/* REVEAL PHASE PANEL */}
                {isRevealPhase && lastRoundResult && (
                  <div className="space-y-4 animate-fadeIn">
                    <div className="rounded-2xl border border-rose-500/45 bg-rose-950/25 p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <span className="text-[10px] font-mono uppercase tracking-[0.2em] text-rose-300 font-bold block">
                          System&apos;s Forbidden Word Was
                        </span>
                        <span className="text-2xl sm:text-3xl font-display font-black text-white">
                          <DecryptWordText word={lastRoundResult.systemWord} playSound={true} />
                        </span>
                      </div>

                      {myRevealOutcome && myRevealOutcome.status !== 'ELIMINATED' && (
                        <span
                          className={`px-3.5 py-1.5 rounded-xl font-mono font-black text-xs uppercase border ${
                            myRevealOutcome.status === 'SAFE'
                              ? 'bg-lime-500/20 border-lime-400/45 text-lime-200'
                              : 'bg-rose-600/30 border-rose-400/60 text-rose-100'
                          }`}
                        >
                          {myRevealOutcome.status === 'SAFE'
                            ? `SAFE · +${myRevealOutcome.pointsAwarded} PTS · −${getDepthGainForRarity(
                                myRevealOutcome.rarity
                              )}m`
                            : myRevealOutcome.status === 'REPEATED'
                            ? 'REPEATED · −1 LIFE'
                            : 'TIMEOUT · −1 LIFE'}
                        </span>
                      )}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {lastRoundResult.outcomes
                        .filter((o) => o.status !== 'ELIMINATED')
                        .map((o) => (
                          <div
                            key={o.userId}
                            className={`rounded-xl px-3.5 py-2.5 border flex items-center justify-between gap-2 text-xs ${
                              o.status === 'SAFE'
                                ? 'border-lime-400/30 bg-lime-950/15'
                                : 'border-rose-500/40 bg-rose-950/25'
                            }`}
                          >
                            <div className="min-w-0">
                              <span className="font-bold text-white block truncate">
                                {o.username}
                              </span>
                              <span
                                className={`font-mono text-[11px] ${
                                  o.status === 'SAFE' ? 'text-lime-300' : 'text-rose-300'
                                }`}
                              >
                                {o.matchedCanonical || 'Timed Out'}
                              </span>
                            </div>
                            <span
                              className={`font-mono font-black text-[11px] shrink-0 ${
                                o.status === 'SAFE' ? 'text-lime-300' : 'text-rose-400'
                              }`}
                            >
                              {o.status === 'SAFE' ? (
                                <span className="inline-flex items-center gap-0.5">
                                  <Zap className="w-3 h-3" />+{o.pointsAwarded}
                                </span>
                              ) : (
                                '−1 ❤️'
                              )}
                            </span>
                          </div>
                        ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* RIGHT: Live Survivors & Depth Board (4 cols) */}
          <aside className="lg:col-span-4 rounded-3xl obsidian-panel p-4 sm:p-5 space-y-3 min-w-0">
            <div className="flex items-center justify-between border-b border-white/[0.07] pb-2.5">
              <span className="text-xs font-mono font-black uppercase tracking-[0.16em] text-slate-300 flex items-center gap-1.5">
                <Users className="w-4 h-4 text-orange-400" />
                Live Probes ({aliveCount}/{noRepeatRoom.players.length})
              </span>
            </div>

            <div className="space-y-2">
              {sortedPlayers.map((p) => {
                const isMe = p.userId === user.id;
                const isBot = p.userId.startsWith('guest-bot-');
                const pDepth = playerDepthMap.get(p.userId) || 0;
                return (
                  <div
                    key={p.userId}
                    className={`rounded-2xl px-3 py-2.5 border flex items-center justify-between gap-2 transition-all ${
                      !p.isAlive
                        ? 'opacity-45 border-white/[0.05] bg-black/30'
                        : isMe
                        ? 'border-orange-400/40 bg-orange-500/10'
                        : 'border-white/[0.08] bg-white/[0.03]'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5 text-xs font-bold text-white truncate">
                        {isBot && <Bot className="w-3.5 h-3.5 text-cyan-300 shrink-0" />}
                        <span className="truncate">{p.username}</span>
                        {p.isAlive && p.hasLockedAnswer && isPromptPhase && (
                          <CheckCircle2 className="w-3.5 h-3.5 text-cyan-300 shrink-0" />
                        )}
                      </div>
                      <div className="flex items-center gap-2 mt-1">
                        <div className="flex items-center gap-0.5">
                          {Array.from({ length: p.maxLives }).map((_, idx) => (
                            <Heart
                              key={idx}
                              className={`w-3 h-3 ${
                                idx < p.lives ? 'text-rose-500 fill-rose-500' : 'text-slate-700'
                              }`}
                            />
                          ))}
                        </div>
                        <span className="text-[10px] font-mono text-slate-500">−{pDepth}m</span>
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      <span className="font-mono font-black text-xs text-amber-300 block tabular-nums">
                        {p.score.toLocaleString()}
                      </span>
                      <span className="text-[9px] font-mono uppercase text-slate-500">
                        {p.isAlive ? (p.hasLockedAnswer && isPromptPhase ? 'Cloaked' : 'Alive') : 'Out'}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
};
