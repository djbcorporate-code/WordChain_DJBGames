import {
  buildDailyNoRepeatRun,
  computeNoRepeatLevelScore,
  getNoRepeatDailyDateKey,
  getNoRepeatDailyPuzzleNumber,
  getNoRepeatTimerForLevel,
  NOREPEAT_CATEGORIES,
  NOREPEAT_DAILY_LEVELS,
  NOREPEAT_DEFAULT_SETTINGS,
  NOREPEAT_PREP_COUNTDOWN_SEC,
  NoRepeatAnswerOption,
  NoRepeatCategoryId,
  NoRepeatPrompt,
  NoRepeatRarity,
  NoRepeatSoloMode,
  pickNextNoRepeatPrompt,
  pickWeightedSystemWord,
  validateNoRepeatAnswer,
} from '@wordchain/shared';
import {
  ArrowDown,
  ArrowLeft,
  Calendar,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  Flame,
  Heart,
  Infinity as InfinityIcon,
  Lock,
  RotateCcw,
  Send,
  ShieldAlert,
  Sparkles,
  Trophy,
  Volume2,
  VolumeX,
  Zap,
} from 'lucide-react';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ProbeMood } from '../components/norepeat/GhostProbeMascot.js';
import {
  CircularTimerRing,
  DecryptWordText,
  MindDodgeDiveChart,
} from '../components/norepeat/MindDodgeDiveChart.js';
import {
  getDepthGainForRarity,
  getMindBearingForDepth,
} from '../components/norepeat/mindDodgeDepth.js';
import { MindDodgeVaultStage } from '../components/norepeat/MindDodgeVaultStage.js';
import {
  NoRepeatAnswerSheet,
  NoRepeatReviewEntry,
} from '../components/norepeat/NoRepeatAnswerSheet.js';
import { useAuth } from '../context/AuthContext.js';
import { api } from '../services/api.js';
import { soundManager } from '../utils/sound.js';

interface NoRepeatSoloArenaProps {
  mode: NoRepeatSoloMode;
  category: NoRepeatCategoryId;
  onExit: () => void;
}

type SoloStage = 'PREP' | 'ACTIVE' | 'REVEAL' | 'DESCENDING' | 'SUMMARY';

interface ActiveLevelData {
  level: number;
  prompt: NoRepeatPrompt;
  systemWord: NoRepeatAnswerOption;
  durationSec: number;
}

const STARTING_LIVES = NOREPEAT_DEFAULT_SETTINGS.startingLives;
const INITIAL_TIMER_SEC = NOREPEAT_DEFAULT_SETTINGS.initialTimerSec;
const MIN_TIMER_SEC = NOREPEAT_DEFAULT_SETTINGS.minTimerSec;
const PREP_COUNTDOWN_MS = NOREPEAT_PREP_COUNTDOWN_SEC * 1000;
const DESCENT_WARP_MS = 680;

export const NoRepeatSoloArena: React.FC<NoRepeatSoloArenaProps> = ({
  mode,
  category,
  onExit,
}) => {
  const { user, refreshUser } = useAuth();
  const dailyDateKey = useMemo(() => getNoRepeatDailyDateKey(), []);
  const dailyNumber = useMemo(() => getNoRepeatDailyPuzzleNumber(dailyDateKey), [dailyDateKey]);
  const dailyLevels = useMemo(
    () => (mode === 'DAILY' ? buildDailyNoRepeatRun(dailyDateKey, NOREPEAT_DAILY_LEVELS) : []),
    [mode, dailyDateKey]
  );

  const usedPromptIdsRef = useRef<Set<string>>(new Set());
  const inputRef = useRef<HTMLInputElement>(null);
  const xpSubmittedRef = useRef(false);
  const descentTimerRef = useRef<number | null>(null);
  const typingTimerRef = useRef<number | null>(null);

  const buildLevel = useCallback(
    (levelNum: number): ActiveLevelData => {
      if (mode === 'DAILY') {
        const seeded = dailyLevels[levelNum - 1] || dailyLevels[0];
        return {
          level: levelNum,
          prompt: seeded.prompt,
          systemWord: seeded.systemWord,
          durationSec: getNoRepeatTimerForLevel(levelNum, INITIAL_TIMER_SEC, MIN_TIMER_SEC),
        };
      }
      const prompt = pickNextNoRepeatPrompt(category, usedPromptIdsRef.current);
      const systemWord = pickWeightedSystemWord(prompt);
      return {
        level: levelNum,
        prompt,
        systemWord,
        durationSec: getNoRepeatTimerForLevel(levelNum, INITIAL_TIMER_SEC, MIN_TIMER_SEC),
      };
    },
    [mode, category, dailyLevels]
  );

  const [stage, setStage] = useState<SoloStage>('PREP');
  const [activeLevel, setActiveLevel] = useState<ActiveLevelData>(() => buildLevel(1));
  const [prepLeftMs, setPrepLeftMs] = useState<number>(PREP_COUNTDOWN_MS);
  const [timeLeftMs, setTimeLeftMs] = useState<number>(
    () => getNoRepeatTimerForLevel(1, INITIAL_TIMER_SEC, MIN_TIMER_SEC) * 1000
  );
  const [lives, setLives] = useState<number>(STARTING_LIVES);
  const [score, setScore] = useState<number>(0);
  const [depthMeters, setDepthMeters] = useState<number>(0);
  const [lastDepthDelta, setLastDepthDelta] = useState<number>(0);
  const [lastSubmittedRaw, setLastSubmittedRaw] = useState<string | null>(null);
  const [streak, setStreak] = useState<number>(0);
  const [bestStreak, setBestStreak] = useState<number>(0);
  const [inputValue, setInputValue] = useState<string>('');
  const [inlineError, setInlineError] = useState<string | null>(null);
  const [shakeInput, setShakeInput] = useState<boolean>(false);
  const [typingActive, setTypingActive] = useState<boolean>(false);
  const [isMuted, setIsMuted] = useState<boolean>(() => soundManager.getMuted());
  const [history, setHistory] = useState<NoRepeatReviewEntry[]>([]);
  const [latestReveal, setLatestReveal] = useState<NoRepeatReviewEntry | null>(null);
  const [copiedShare, setCopiedShare] = useState<boolean>(false);
  const [dailyRank, setDailyRank] = useState<number | null>(null);
  const [xpAwarded, setXpAwarded] = useState<number>(0);

  const prepDeadlineMsRef = useRef<number>(Date.now() + PREP_COUNTDOWN_MS);
  const lastPrepTickRef = useRef<number>(NOREPEAT_PREP_COUNTDOWN_SEC);
  const levelStartMsRef = useRef<number>(Date.now());
  const levelDeadlineMsRef = useRef<number>(
    Date.now() + getNoRepeatTimerForLevel(1, INITIAL_TIMER_SEC, MIN_TIMER_SEC) * 1000
  );

  useEffect(() => {
    return () => {
      if (descentTimerRef.current) window.clearTimeout(descentTimerRef.current);
      if (typingTimerRef.current) window.clearTimeout(typingTimerRef.current);
    };
  }, []);

  const finishRun = useCallback(
    (
      finalHistory: NoRepeatReviewEntry[],
      finalScore: number,
      finalLives: number,
      finalBestStreak: number
    ) => {
      setStage('SUMMARY');
      const cleared = finalHistory.filter((h) => h.status === 'SAFE').length;
      const computedXp = Math.min(350, Math.max(25, cleared * 22 + (finalLives > 0 ? 40 : 0)));
      setXpAwarded(computedXp);

      if (finalLives > 0) {
        soundManager.playVictory();
      } else {
        soundManager.playEliminated();
      }

      if (user && !xpSubmittedRef.current) {
        xpSubmittedRef.current = true;
        if (mode === 'DAILY') {
          api.noRepeat
            .submitDailyScore({
              score: finalScore,
              levelsCleared: cleared,
              livesRemaining: finalLives,
              bestStreak: finalBestStreak,
              xpEarned: computedXp,
            })
            .then((res) => {
              setDailyRank(res.rank);
              refreshUser().catch(() => {});
            })
            .catch(() => {});
        } else {
          api.noRepeat
            .submitSoloXp(computedXp)
            .then(() => refreshUser().catch(() => {}))
            .catch(() => {});
        }
      }
    },
    [mode, user, refreshUser]
  );

  const resolveLevel = useCallback(
    (
      outcomeType: 'SAFE' | 'REPEATED' | 'TIMEOUT',
      matchedWord: string | null,
      matchedRarity: NoRepeatRarity | null,
      rawTyped: string | null = null
    ) => {
      const remainingSec = Math.max(0, (levelDeadlineMsRef.current - Date.now()) / 1000);
      let nextLives = lives;
      let nextStreak = streak;
      let nextBestStreak = bestStreak;
      let pointsAwarded = 0;
      let depthDelta = 0;

      if (outcomeType === 'SAFE' && matchedRarity) {
        nextStreak = streak + 1;
        nextBestStreak = Math.max(bestStreak, nextStreak);
        pointsAwarded = computeNoRepeatLevelScore({
          level: activeLevel.level,
          remainingSec,
          durationSec: activeLevel.durationSec,
          streak: nextStreak,
          rarity: matchedRarity,
        });
        depthDelta = getDepthGainForRarity(matchedRarity);
        soundManager.playMindDodgeSafe(matchedRarity);
      } else {
        nextLives = Math.max(0, lives - 1);
        nextStreak = 0;
        soundManager.playMindDodgeLaserHit();
      }

      const nextScore = score + pointsAwarded;
      const entry: NoRepeatReviewEntry = {
        level: activeLevel.level,
        category: activeLevel.prompt.category,
        promptText: activeLevel.prompt.prompt,
        systemWord: activeLevel.systemWord.word,
        systemWordRarity: activeLevel.systemWord.rarity,
        playerAnswer: matchedWord,
        playerRarity: matchedRarity,
        status: outcomeType,
        pointsAwarded,
        allValidAnswers: activeLevel.prompt.answers.map((a) => ({
          word: a.word,
          rarity: a.rarity,
        })),
      };

      const nextHistory = [...history, entry];
      setLives(nextLives);
      setScore(nextScore);
      setDepthMeters((prev) => prev + depthDelta);
      setLastDepthDelta(depthDelta);
      setStreak(nextStreak);
      setBestStreak(nextBestStreak);
      setHistory(nextHistory);
      setLatestReveal(entry);
      setLastSubmittedRaw(rawTyped);
      setInlineError(null);
      setInputValue('');
      setTypingActive(false);
      setStage('REVEAL');
    },
    [activeLevel, lives, streak, bestStreak, score, history]
  );

  // 3-second pre-typing read countdown before ACTIVE timer starts draining
  useEffect(() => {
    if (stage !== 'PREP') return;

    const interval = setInterval(() => {
      const remaining = prepDeadlineMsRef.current - Date.now();
      if (remaining <= 0) {
        clearInterval(interval);
        setPrepLeftMs(0);
        const now = Date.now();
        levelStartMsRef.current = now;
        levelDeadlineMsRef.current = now + activeLevel.durationSec * 1000;
        setTimeLeftMs(activeLevel.durationSec * 1000);
        setStage('ACTIVE');
        soundManager.playMindDodgeDecryptTick();
      } else {
        setPrepLeftMs(remaining);
        const secInt = Math.ceil(remaining / 1000);
        if (secInt < lastPrepTickRef.current && secInt >= 1) {
          lastPrepTickRef.current = secInt;
          soundManager.playTimerTick();
        }
      }
    }, 50);

    return () => clearInterval(interval);
  }, [stage, activeLevel.durationSec]);

  // High-frequency countdown ticker during ACTIVE stage
  useEffect(() => {
    if (stage !== 'ACTIVE') return;

    const interval = setInterval(() => {
      const remaining = levelDeadlineMsRef.current - Date.now();
      if (remaining <= 0) {
        clearInterval(interval);
        setTimeLeftMs(0);
        resolveLevel('TIMEOUT', null, null);
      } else {
        setTimeLeftMs(remaining);
      }
    }, 50);

    return () => clearInterval(interval);
  }, [stage, resolveLevel]);

  // Focus input when entering a new ACTIVE level
  useEffect(() => {
    if (stage === 'ACTIVE') {
      const t = setTimeout(() => inputRef.current?.focus(), 40);
      return () => clearTimeout(t);
    }
  }, [stage, activeLevel.level]);

  const handleAdvance = useCallback(() => {
    if (stage !== 'REVEAL') return;

    const isOutOfLives = lives <= 0;
    const isDailyComplete = mode === 'DAILY' && activeLevel.level >= NOREPEAT_DAILY_LEVELS;

    if (isOutOfLives || isDailyComplete) {
      finishRun(history, score, lives, bestStreak);
      return;
    }

    // Trigger dramatic Krillion-inspired descent warp before next shrinking clock begins!
    setStage('DESCENDING');
    soundManager.playMindDodgeDive();

    const nextNum = activeLevel.level + 1;
    const nextData = buildLevel(nextNum);

    if (descentTimerRef.current) window.clearTimeout(descentTimerRef.current);
    descentTimerRef.current = window.setTimeout(() => {
      setActiveLevel(nextData);
      prepDeadlineMsRef.current = Date.now() + PREP_COUNTDOWN_MS;
      lastPrepTickRef.current = NOREPEAT_PREP_COUNTDOWN_SEC;
      setPrepLeftMs(PREP_COUNTDOWN_MS);
      setTimeLeftMs(nextData.durationSec * 1000);
      setLatestReveal(null);
      setLastSubmittedRaw(null);
      setLastDepthDelta(0);
      setInlineError(null);
      setInputValue('');
      setStage('PREP');
      soundManager.playTimerTick();
    }, DESCENT_WARP_MS);
  }, [stage, lives, mode, activeLevel.level, history, score, bestStreak, buildLevel, finishRun]);

  // Allow pressing Enter to descend from Reveal stage
  useEffect(() => {
    if (stage !== 'REVEAL') return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        handleAdvance();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [stage, handleAdvance]);

  const handleInputChange = (val: string) => {
    setInputValue(val);
    if (inlineError) setInlineError(null);
    setTypingActive(true);
    if (typingTimerRef.current) window.clearTimeout(typingTimerRef.current);
    typingTimerRef.current = window.setTimeout(() => setTypingActive(false), 320);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (stage !== 'ACTIVE') return;

    const trimmed = inputValue.trim();
    const validation = validateNoRepeatAnswer(activeLevel.prompt, trimmed);

    if (!validation.valid || !validation.canonicalWord || !validation.rarity) {
      setInlineError(
        validation.reason === 'EMPTY'
          ? 'Type a word before locking in!'
          : `"${trimmed}" — no echo detected. Try another valid match!`
      );
      setShakeInput(true);
      soundManager.playWordRejected();
      setTimeout(() => setShakeInput(false), 380);
      return;
    }

    const matchedSystem =
      validation.canonicalWord.toLowerCase() === activeLevel.systemWord.word.toLowerCase();

    resolveLevel(
      matchedSystem ? 'REPEATED' : 'SAFE',
      validation.canonicalWord,
      validation.rarity,
      trimmed
    );
  };

  const handleRestart = () => {
    if (descentTimerRef.current) window.clearTimeout(descentTimerRef.current);
    usedPromptIdsRef.current.clear();
    xpSubmittedRef.current = false;
    const first = buildLevel(1);
    setActiveLevel(first);
    prepDeadlineMsRef.current = Date.now() + PREP_COUNTDOWN_MS;
    lastPrepTickRef.current = NOREPEAT_PREP_COUNTDOWN_SEC;
    setPrepLeftMs(PREP_COUNTDOWN_MS);
    setTimeLeftMs(first.durationSec * 1000);
    setLives(STARTING_LIVES);
    setScore(0);
    setDepthMeters(0);
    setLastDepthDelta(0);
    setLastSubmittedRaw(null);
    setStreak(0);
    setBestStreak(0);
    setHistory([]);
    setLatestReveal(null);
    setInlineError(null);
    setInputValue('');
    setDailyRank(null);
    setStage('PREP');
    soundManager.playMindDodgeDive();
  };

  const handleCopyResult = () => {
    const dodgedCount = history.filter((h) => h.status === 'SAFE').length;
    const bearing = getMindBearingForDepth(depthMeters);
    const tiles = history
      .map((h) => (h.status === 'SAFE' ? '🟩' : h.status === 'REPEATED' ? '🟥' : '🟨'))
      .join('');
    const header =
      mode === 'DAILY'
        ? `DJB Arcade · MindDodge Daily #${dailyNumber}`
        : `DJB Arcade · MindDodge (Endless Survival)`;
    const text = `${header}\nDepth: −${depthMeters}m (${bearing.label})\nLevel: ${history.length} · Dodged: ${dodgedCount} · Score: ${score.toLocaleString()}\nLives: ${'❤️'.repeat(lives)}${'🖤'.repeat(STARTING_LIVES - lives)}\n${tiles}`;
    navigator.clipboard?.writeText(text).catch(() => {});
    setCopiedShare(true);
    setTimeout(() => setCopiedShare(false), 1800);
  };

  const handleToggleMute = () => {
    setIsMuted(soundManager.toggleMute());
  };

  const isPrep = stage === 'PREP';
  const prepLeftSec = Math.max(0, prepLeftMs / 1000);
  const prepSecInt = isPrep ? Math.max(1, Math.ceil(prepLeftMs / 1000)) : null;
  const prepPercent = Math.max(0, Math.min(100, (prepLeftMs / PREP_COUNTDOWN_MS) * 100));
  const timeLeftSec = Math.max(0, timeLeftMs / 1000);
  const timerPercent = Math.max(
    0,
    Math.min(100, (timeLeftMs / (activeLevel.durationSec * 1000)) * 100)
  );
  const isUrgent = stage === 'ACTIVE' && timeLeftSec <= 4;
  const catMeta = NOREPEAT_CATEGORIES.find((c) => c.id === activeLevel.prompt.category);

  const probeMood: ProbeMood =
    stage === 'DESCENDING'
      ? 'DESCENDING'
      : stage === 'REVEAL' && latestReveal
      ? latestReveal.status === 'SAFE'
        ? 'SAFE'
        : latestReveal.status === 'REPEATED'
        ? 'REPEATED'
        : 'TIMEOUT'
      : shakeInput
      ? 'DEFLECT'
      : isUrgent
      ? 'URGENT'
      : 'IDLE';

  const nextLevelClockSec = getNoRepeatTimerForLevel(
    activeLevel.level + 1,
    INITIAL_TIMER_SEC,
    MIN_TIMER_SEC
  );

  return (
    <div className="min-h-[100dvh] w-full min-w-0 bg-[#05070E] text-slate-100 flex flex-col relative">
      {/* Subtle Crimson Vignette under 4s remaining */}
      {isUrgent && (
        <div
          className="pointer-events-none fixed inset-0 z-20 animate-pulse"
          style={{
            boxShadow: 'inset 0 0 90px rgba(244, 63, 94, 0.28)',
          }}
        />
      )}

      {/* Top Focused Telemetry Bar */}
      <header className="sticky top-0 z-30 w-full border-b border-white/[0.08] bg-[#060913]/95 backdrop-blur-xl">
        <div className="w-full max-w-4xl mx-auto px-3 sm:px-6 h-14 sm:h-16 flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={onExit}
              className="px-2.5 sm:px-3 py-1.5 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] border border-white/[0.09] text-xs font-bold text-slate-300 hover:text-white inline-flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span className="hidden xs:inline sm:inline">Exit</span>
            </button>
            <button
              type="button"
              onClick={handleToggleMute}
              title={isMuted ? 'Unmute Sound FX' : 'Mute Sound FX'}
              aria-label={isMuted ? 'Unmute Sound FX' : 'Mute Sound FX'}
              className="p-1.5 sm:p-2 rounded-xl bg-white/[0.04] hover:bg-white/[0.09] border border-white/[0.08] text-slate-300 hover:text-white transition-colors cursor-pointer"
            >
              {isMuted ? <VolumeX className="w-3.5 h-3.5 text-slate-500" /> : <Volume2 className="w-3.5 h-3.5 text-orange-300" />}
            </button>
          </div>

          {/* Center Progress / Mode Pill */}
          <div className="flex flex-col items-center min-w-0">
            <span className="text-[10px] font-mono font-bold uppercase tracking-[0.14em] text-orange-400 inline-flex items-center gap-1 truncate max-w-full">
              {mode === 'DAILY' ? (
                <>
                  <Calendar className="w-3 h-3 shrink-0" />
                  Daily #{dailyNumber} · L{activeLevel.level}/{NOREPEAT_DAILY_LEVELS}
                </>
              ) : (
                <>
                  <InfinityIcon className="w-3 h-3 shrink-0" />
                  MindDodge · Level {activeLevel.level}
                </>
              )}
            </span>
            {mode === 'DAILY' && (
              <div className="flex items-center gap-1 mt-1">
                {Array.from({ length: NOREPEAT_DAILY_LEVELS }).map((_, idx) => {
                  const done = history[idx];
                  const isCurrent = stage !== 'SUMMARY' && idx === activeLevel.level - 1 && !done;
                  return (
                    <span
                      key={idx}
                      className={`h-1.5 w-2.5 sm:w-4 rounded-full transition-all ${
                        done
                          ? done.status === 'SAFE'
                            ? 'bg-lime-400'
                            : done.status === 'REPEATED'
                            ? 'bg-rose-500'
                            : 'bg-amber-400'
                          : isCurrent
                          ? 'bg-orange-400 animate-pulse'
                          : 'bg-white/15'
                      }`}
                    />
                  );
                })}
              </div>
            )}
          </div>

          {/* Right HUD: Lives & Score */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <div className="flex items-center gap-0.5 sm:gap-1" aria-label={`${lives} lives left`}>
              {Array.from({ length: STARTING_LIVES }).map((_, idx) => (
                <Heart
                  key={idx}
                  className={`w-4 h-4 transition-all duration-300 ${
                    idx < lives
                      ? 'text-rose-500 fill-rose-500 drop-shadow-[0_0_8px_rgba(244,63,94,0.45)] scale-100'
                      : 'text-slate-700 scale-90'
                  }`}
                />
              ))}
            </div>
            <div className="px-2.5 py-1 rounded-xl bg-white/[0.04] border border-white/[0.09] font-mono font-black text-xs text-amber-300 tabular-nums">
              {score.toLocaleString()}
            </div>
          </div>
        </div>
      </header>

      {/* Main Centered Stage */}
      <div className="flex-1 w-full max-w-3xl mx-auto px-3 sm:px-6 py-3 sm:py-4 flex flex-col justify-center">
        {stage === 'SUMMARY' ? (
          <div className="space-y-5 animate-fadeIn w-full min-w-0">
            {/* End-of-Run Summary Card */}
            <div className="rounded-3xl obsidian-panel overflow-hidden">
              <div className="h-[3px] w-full bg-gradient-to-r from-orange-400 via-rose-500 to-lime-400" />
              <div className="p-5 sm:p-8 text-center space-y-5">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-orange-500/15 border border-orange-400/35 text-orange-300 text-[10px] font-mono font-bold uppercase tracking-[0.18em]">
                  <Trophy className="w-3.5 h-3.5" />
                  <span>
                    {mode === 'DAILY'
                      ? lives > 0
                        ? `Daily #${dailyNumber} Cleared!`
                        : `Daily #${dailyNumber} Ended`
                      : `Descent Complete · Level ${history.length}`}
                  </span>
                </div>

                <div>
                  <h1 className="text-3xl sm:text-5xl font-display font-bold text-white tracking-tight">
                    −{depthMeters.toLocaleString()}m{' '}
                    <span className="text-orange-400 text-2xl sm:text-3xl">
                      · {score.toLocaleString()} PTS
                    </span>
                  </h1>
                  <p className="text-xs sm:text-sm text-slate-400 mt-1.5">
                    {lives > 0
                      ? 'Your Ghost Probe breached all 10 daily layers without falling!'
                      : 'All 3 shield lives depleted — inspect every Oracle word below.'}
                  </p>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  <div className="obsidian-inset rounded-2xl p-3">
                    <span className="text-[10px] font-mono uppercase text-slate-500 block">
                      Dodged
                    </span>
                    <span className="text-lg font-mono font-black text-lime-300">
                      {history.filter((h) => h.status === 'SAFE').length}/{history.length}
                    </span>
                  </div>
                  <div className="obsidian-inset rounded-2xl p-3">
                    <span className="text-[10px] font-mono uppercase text-slate-500 block">
                      Best Streak
                    </span>
                    <span className="text-lg font-mono font-black text-orange-300">
                      {bestStreak}
                    </span>
                  </div>
                  <div className="obsidian-inset rounded-2xl p-3">
                    <span className="text-[10px] font-mono uppercase text-slate-500 block">
                      Lives Left
                    </span>
                    <span className="text-lg font-mono font-black text-rose-400">
                      {lives}/{STARTING_LIVES}
                    </span>
                  </div>
                  <div className="obsidian-inset rounded-2xl p-3">
                    <span className="text-[10px] font-mono uppercase text-slate-500 block">
                      {dailyRank ? 'Daily Rank' : 'XP Earned'}
                    </span>
                    <span className="text-lg font-mono font-black text-amber-300">
                      {dailyRank ? `#${dailyRank}` : `+${xpAwarded}`}
                    </span>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-center gap-2.5 pt-2">
                  <button
                    type="button"
                    onClick={handleCopyResult}
                    className="px-4 py-2.5 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] border border-white/[0.12] text-xs font-bold text-white inline-flex items-center gap-1.5 transition-all cursor-pointer"
                  >
                    {copiedShare ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-lime-400" />
                        <span className="text-lime-300">Result Copied!</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5 text-orange-300" />
                        <span>Copy Result</span>
                      </>
                    )}
                  </button>

                  {mode === 'ENDLESS' && (
                    <button
                      type="button"
                      onClick={handleRestart}
                      className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-orange-500 to-rose-500 hover:from-orange-400 hover:to-rose-400 text-slate-950 font-black text-xs uppercase tracking-wider inline-flex items-center gap-1.5 shadow-lg shadow-orange-500/25 transition-all cursor-pointer"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>Dive Again</span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={onExit}
                    className="px-4 py-2.5 rounded-xl border border-white/[0.1] bg-black/40 hover:bg-white/[0.08] text-xs font-bold text-slate-300 hover:text-white transition-colors cursor-pointer"
                  >
                    Back to Hub
                  </button>
                </div>
              </div>
            </div>

            {/* Krillion-inspired Depth Trajectory Graph & Bearing Tier Scale */}
            <MindDodgeDiveChart entries={history} totalDepth={depthMeters} />

            {/* Expandable Answer Sheet */}
            <NoRepeatAnswerSheet entries={history} />
          </div>
        ) : (
          <div className="space-y-3.5 sm:space-y-4 w-full min-w-0 animate-fadeIn">
            {/* LIVE KINETIC NEURAL VAULT DESCENT STAGE (Ghost Probe + Laser + Vertical Depth Ruler) */}
            <MindDodgeVaultStage
              mood={probeMood}
              depthMeters={depthMeters}
              level={activeLevel.level}
              lastDepthDelta={lastDepthDelta}
              lastPointsDelta={latestReveal?.pointsAwarded ?? 0}
              lastRarity={latestReveal?.playerRarity ?? null}
              systemWord={stage === 'REVEAL' ? latestReveal?.systemWord ?? null : null}
              nextTimerSec={nextLevelClockSec}
              prepSecondsLeft={prepSecInt}
              typingActive={typingActive}
            />

            {/* Level Telemetry Strip */}
            <div className="flex flex-wrap items-center justify-between gap-2 px-1">
              <div className="flex items-center gap-2">
                {catMeta && (
                  <span
                    className={`px-2.5 py-1 rounded-full text-[10px] font-mono font-bold uppercase border ${catMeta.accentClass}`}
                  >
                    {catMeta.emoji} {catMeta.label}
                  </span>
                )}
                {streak >= 2 && (
                  <span className="px-2.5 py-1 rounded-full text-[10px] font-mono font-bold uppercase bg-amber-500/15 border border-amber-400/35 text-amber-300 inline-flex items-center gap-1">
                    <Flame className="w-3 h-3" /> {streak} Streak
                  </span>
                )}
              </div>

              <span className="text-[11px] font-mono text-slate-400 inline-flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-orange-400" />
                Level Clock: <strong className="text-white">{activeLevel.durationSec}s</strong>
                <span className="hidden sm:inline text-slate-500">
                  ({NOREPEAT_PREP_COUNTDOWN_SEC}s read first)
                </span>
              </span>
            </div>

            {/* Center Prompt & Input / Reveal Card */}
            <div className="rounded-3xl obsidian-panel bg-obsidian-grid overflow-hidden relative">
              <div
                className={`h-1.5 transition-all duration-75 ${
                  stage === 'DESCENDING'
                    ? 'bg-gradient-to-r from-amber-300 via-orange-400 to-lime-400 animate-pulse'
                    : isPrep
                    ? 'bg-gradient-to-r from-cyan-400 via-sky-400 to-cyan-300'
                    : stage === 'REVEAL'
                    ? latestReveal?.status === 'SAFE'
                      ? 'bg-lime-400'
                      : 'bg-rose-500'
                    : isUrgent
                    ? 'bg-gradient-to-r from-rose-500 to-red-500'
                    : 'bg-gradient-to-r from-orange-400 via-amber-400 to-lime-400'
                }`}
                style={{
                  width: isPrep
                    ? `${prepPercent}%`
                    : stage === 'ACTIVE'
                    ? `${timerPercent}%`
                    : '100%',
                }}
              />

              <div className="p-4 sm:p-5 space-y-3.5">
                <div className="flex items-start justify-between gap-3 sm:gap-4">
                  <div className="space-y-1.5 min-w-0">
                    <span
                      className={`text-[10px] font-mono font-bold uppercase tracking-[0.2em] flex items-center gap-1.5 ${
                        isPrep ? 'text-cyan-300' : 'text-orange-400'
                      }`}
                    >
                      <Sparkles className="w-3.5 h-3.5 shrink-0" />
                      {stage === 'DESCENDING'
                        ? `Engaging Thrusters · Dropping to Level ${activeLevel.level + 1}...`
                        : isPrep
                        ? `Get Ready · Typing Unlocks in ${prepSecInt}s`
                        : `System Hint · Level ${activeLevel.level}`}
                    </span>
                    <h2
                      className={`text-lg sm:text-3xl font-display font-bold text-white leading-snug transition-opacity duration-200 ${
                        stage === 'DESCENDING' ? 'opacity-30' : 'opacity-100'
                      }`}
                    >
                      {activeLevel.prompt.prompt}
                    </h2>
                    <p className="text-xs text-slate-400">
                      Shortcuts &amp; acronyms OK (QC, UP, BGC, CamSur) · Rarer answers sink deeper (−100m / −160m / −240m).
                    </p>
                  </div>

                  {/* Tactile Circular SVG Countdown Ring */}
                  {isPrep && (
                    <CircularTimerRing
                      timeLeftSec={prepLeftSec}
                      durationSec={NOREPEAT_PREP_COUNTDOWN_SEC}
                      isPrep={true}
                      size={72}
                    />
                  )}
                  {stage === 'ACTIVE' && (
                    <CircularTimerRing
                      timeLeftSec={timeLeftSec}
                      durationSec={activeLevel.durationSec}
                      isUrgent={isUrgent}
                      size={72}
                    />
                  )}
                </div>

                {/* PREP / ACTIVE INPUT / REVEAL / DESCENDING */}
                {isPrep || stage === 'ACTIVE' ? (
                  <form onSubmit={handleSubmit} className="space-y-2.5">
                    {inlineError && !isPrep && (
                      <div className="px-3.5 py-2 rounded-xl bg-amber-500/15 border border-amber-400/40 text-xs font-semibold text-amber-200 flex items-center gap-2">
                        <ShieldAlert className="w-4 h-4 text-amber-400 shrink-0" />
                        <span>{inlineError}</span>
                      </div>
                    )}

                    <div
                      className={`flex flex-col sm:flex-row gap-2.5 ${
                        shakeInput ? 'animate-shake' : ''
                      }`}
                    >
                      <input
                        ref={inputRef}
                        type="text"
                        disabled={isPrep}
                        value={inputValue}
                        onChange={(e) => handleInputChange(e.target.value)}
                        autoComplete="off"
                        autoCorrect="off"
                        spellCheck={false}
                        placeholder={
                          isPrep
                            ? `Read the hint... typing unlocks in ${prepSecInt}s (${activeLevel.durationSec}s clock ready)`
                            : 'Type a valid answer, shortcut, or acronym...'
                        }
                        className={`flex-1 min-w-0 px-4 py-3.5 rounded-2xl border outline-none text-sm sm:text-base font-bold transition-colors ${
                          isPrep
                            ? 'bg-cyan-950/20 border-cyan-400/35 text-cyan-200 placeholder:text-cyan-200/70 cursor-not-allowed'
                            : 'bg-[#05070E]/95 border-white/[0.15] focus:border-orange-400 text-white placeholder:text-slate-500'
                        }`}
                      />
                      <button
                        type="submit"
                        disabled={isPrep}
                        className={`px-6 py-3.5 rounded-2xl font-black uppercase tracking-wider text-xs sm:text-sm inline-flex items-center justify-center gap-2 transition-all shrink-0 ${
                          isPrep
                            ? 'bg-cyan-500/15 border border-cyan-400/40 text-cyan-200 cursor-not-allowed tabular-nums min-w-[118px]'
                            : 'bg-gradient-to-r from-orange-500 to-rose-500 hover:from-orange-400 hover:to-rose-400 text-slate-950 shadow-lg shadow-orange-500/25 active:scale-[0.98] cursor-pointer'
                        }`}
                      >
                        {isPrep ? (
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
                ) : stage === 'DESCENDING' ? (
                  <div className="py-5 text-center font-mono text-xs uppercase tracking-[0.22em] text-amber-200 flex items-center justify-center gap-2">
                    <ArrowDown className="w-4 h-4 animate-bounce text-orange-400" />
                    <span>
                      Descending · Clock starts at {nextLevelClockSec}s...
                    </span>
                  </div>
                ) : (
                  latestReveal && (
                    <div className="space-y-4 animate-fadeIn">
                      {/* System vs You Comparison Card with Cipher Decrypt */}
                      <div
                        className={`rounded-2xl border p-4 sm:p-5 space-y-4 ${
                          latestReveal.status === 'SAFE'
                            ? 'border-lime-400/45 bg-lime-950/20'
                            : 'border-rose-500/50 bg-rose-950/25'
                        }`}
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            {latestReveal.status === 'SAFE' ? (
                              <CheckCircle2 className="w-5 h-5 text-lime-400" />
                            ) : (
                              <ShieldAlert className="w-5 h-5 text-rose-400" />
                            )}
                            <span
                              className={`text-sm sm:text-base font-black uppercase tracking-wider ${
                                latestReveal.status === 'SAFE'
                                  ? 'text-lime-300'
                                  : 'text-rose-300'
                              }`}
                            >
                              {latestReveal.status === 'SAFE'
                                ? `SAFE! Probe Dodged the Laser`
                                : latestReveal.status === 'REPEATED'
                                ? `REPEATED SYSTEM WORD · −1 LIFE`
                                : `TIME'S UP · −1 LIFE`}
                            </span>
                          </div>

                          {latestReveal.pointsAwarded > 0 && (
                            <span className="px-3 py-1 rounded-full bg-lime-500/20 border border-lime-400/40 font-mono font-black text-xs text-lime-200 inline-flex items-center gap-1">
                              <Zap className="w-3.5 h-3.5" />+{latestReveal.pointsAwarded} PTS · −
                              {lastDepthDelta}m
                            </span>
                          )}
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <div className="rounded-xl bg-black/50 border border-rose-500/35 p-3.5">
                            <span className="text-[10px] font-mono uppercase tracking-widest text-rose-400 font-bold block">
                              System&apos;s Secret Word
                            </span>
                            <div className="text-lg sm:text-xl font-display font-black text-white mt-1 flex items-center justify-between gap-2">
                              <DecryptWordText word={latestReveal.systemWord} playSound={true} />
                              <span className="text-[9px] font-mono uppercase px-2 py-0.5 rounded bg-rose-500/20 text-rose-300 border border-rose-400/30 shrink-0">
                                {latestReveal.systemWordRarity}
                              </span>
                            </div>
                          </div>

                          <div className="rounded-xl bg-black/50 border border-white/[0.12] p-3.5">
                            <span className="text-[10px] font-mono uppercase tracking-widest text-slate-400 font-bold block">
                              Your Locked Answer
                            </span>
                            <div className="text-lg sm:text-xl font-display font-black text-white mt-1 flex items-center justify-between gap-2">
                              <div className="min-w-0">
                                <span className="truncate block">
                                  {latestReveal.playerAnswer || '— No Answer —'}
                                </span>
                                {lastSubmittedRaw &&
                                  latestReveal.playerAnswer &&
                                  lastSubmittedRaw.toLowerCase() !==
                                    latestReveal.playerAnswer.toLowerCase() && (
                                    <span className="text-[10px] font-mono font-normal text-cyan-300/90 block">
                                      matched from &ldquo;{lastSubmittedRaw}&rdquo;
                                    </span>
                                  )}
                              </div>
                              {latestReveal.playerRarity && (
                                <span className="text-[9px] font-mono uppercase px-2 py-0.5 rounded bg-lime-500/20 text-lime-300 border border-lime-400/30 shrink-0">
                                  {latestReveal.playerRarity}
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Signature Krillion-style DESCEND CTA */}
                      <button
                        type="button"
                        onClick={handleAdvance}
                        className="w-full py-3.5 px-6 rounded-2xl bg-gradient-to-r from-orange-500 via-rose-500 to-amber-500 hover:from-orange-400 hover:to-amber-400 text-slate-950 font-black uppercase tracking-[0.18em] text-xs sm:text-sm inline-flex items-center justify-center gap-2 shadow-lg shadow-orange-500/25 active:scale-[0.99] transition-all cursor-pointer"
                      >
                        <span>
                          {lives <= 0
                            ? 'View Descent Summary'
                            : mode === 'DAILY' && activeLevel.level >= NOREPEAT_DAILY_LEVELS
                            ? 'Complete Daily Descent'
                            : `Descend to Level ${activeLevel.level + 1} (${nextLevelClockSec}s Clock)`}
                        </span>
                        <ArrowDown className="w-4 h-4" />
                      </button>
                    </div>
                  )
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
