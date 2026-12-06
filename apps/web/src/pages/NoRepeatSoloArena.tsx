import {
  buildDailyNoRepeatRun,
  computeNoRepeatLevelScore,
  getNoRepeatDailyDateKey,
  getNoRepeatDailyPuzzleNumber,
  getNoRepeatTimerForLevel,
  NOREPEAT_CATEGORIES,
  NOREPEAT_DAILY_LEVELS,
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
  ArrowLeft,
  ArrowRight,
  Calendar,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  Flame,
  Heart,
  Infinity as InfinityIcon,
  RotateCcw,
  Send,
  ShieldAlert,
  Sparkles,
  Trophy,
  Zap,
} from 'lucide-react';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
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

type SoloStage = 'ACTIVE' | 'REVEAL' | 'SUMMARY';

interface ActiveLevelData {
  level: number;
  prompt: NoRepeatPrompt;
  systemWord: NoRepeatAnswerOption;
  durationSec: number;
}

const STARTING_LIVES = 3;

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

  const buildLevel = useCallback(
    (levelNum: number): ActiveLevelData => {
      if (mode === 'DAILY') {
        const seeded = dailyLevels[levelNum - 1] || dailyLevels[0];
        return {
          level: levelNum,
          prompt: seeded.prompt,
          systemWord: seeded.systemWord,
          durationSec: getNoRepeatTimerForLevel(levelNum, 15, 5),
        };
      }
      const prompt = pickNextNoRepeatPrompt(category, usedPromptIdsRef.current);
      const systemWord = pickWeightedSystemWord(prompt);
      return {
        level: levelNum,
        prompt,
        systemWord,
        durationSec: getNoRepeatTimerForLevel(levelNum, 15, 5),
      };
    },
    [mode, category, dailyLevels]
  );

  const [stage, setStage] = useState<SoloStage>('ACTIVE');
  const [activeLevel, setActiveLevel] = useState<ActiveLevelData>(() => buildLevel(1));
  const [timeLeftMs, setTimeLeftMs] = useState<number>(() => getNoRepeatTimerForLevel(1, 15, 5) * 1000);
  const [lives, setLives] = useState<number>(STARTING_LIVES);
  const [score, setScore] = useState<number>(0);
  const [streak, setStreak] = useState<number>(0);
  const [bestStreak, setBestStreak] = useState<number>(0);
  const [inputValue, setInputValue] = useState<string>('');
  const [inlineError, setInlineError] = useState<string | null>(null);
  const [shakeInput, setShakeInput] = useState<boolean>(false);
  const [history, setHistory] = useState<NoRepeatReviewEntry[]>([]);
  const [latestReveal, setLatestReveal] = useState<NoRepeatReviewEntry | null>(null);
  const [copiedShare, setCopiedShare] = useState<boolean>(false);
  const [dailyRank, setDailyRank] = useState<number | null>(null);
  const [xpAwarded, setXpAwarded] = useState<number>(0);

  const levelStartMsRef = useRef<number>(Date.now());
  const levelDeadlineMsRef = useRef<number>(Date.now() + getNoRepeatTimerForLevel(1, 15, 5) * 1000);

  const finishRun = useCallback(
    (finalHistory: NoRepeatReviewEntry[], finalScore: number, finalLives: number, finalBestStreak: number) => {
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
      matchedRarity: NoRepeatRarity | null
    ) => {
      const remainingSec = Math.max(0, (levelDeadlineMsRef.current - Date.now()) / 1000);
      let nextLives = lives;
      let nextStreak = streak;
      let nextBestStreak = bestStreak;
      let pointsAwarded = 0;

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
        soundManager.playWordAccepted();
      } else {
        nextLives = Math.max(0, lives - 1);
        nextStreak = 0;
        soundManager.playWordRejected();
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
      setStreak(nextStreak);
      setBestStreak(nextBestStreak);
      setHistory(nextHistory);
      setLatestReveal(entry);
      setInlineError(null);
      setInputValue('');
      setStage('REVEAL');
    },
    [activeLevel, lives, streak, bestStreak, score, history]
  );

  // High-frequency countdown ticker during ACTIVE stage (reading time included)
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

  // Focus input on new level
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

    const nextNum = activeLevel.level + 1;
    const nextData = buildLevel(nextNum);
    setActiveLevel(nextData);
    levelStartMsRef.current = Date.now();
    levelDeadlineMsRef.current = levelStartMsRef.current + nextData.durationSec * 1000;
    setTimeLeftMs(nextData.durationSec * 1000);
    setLatestReveal(null);
    setInlineError(null);
    setInputValue('');
    setStage('ACTIVE');
  }, [stage, lives, mode, activeLevel.level, history, score, bestStreak, buildLevel, finishRun]);

  // Allow pressing Enter to advance cleanly from Reveal stage (Krillion ergonomic flow)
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

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (stage !== 'ACTIVE') return;

    const trimmed = inputValue.trim();
    const validation = validateNoRepeatAnswer(activeLevel.prompt, trimmed);

    if (!validation.valid || !validation.canonicalWord || !validation.rarity) {
      setInlineError(
        validation.reason === 'EMPTY'
          ? 'Type a word before locking in!'
          : `"${trimmed}" isn't a valid match for this hint — try again!`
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
      validation.rarity
    );
  };

  const handleRestart = () => {
    usedPromptIdsRef.current.clear();
    xpSubmittedRef.current = false;
    const first = buildLevel(1);
    setActiveLevel(first);
    levelStartMsRef.current = Date.now();
    levelDeadlineMsRef.current = levelStartMsRef.current + first.durationSec * 1000;
    setTimeLeftMs(first.durationSec * 1000);
    setLives(STARTING_LIVES);
    setScore(0);
    setStreak(0);
    setBestStreak(0);
    setHistory([]);
    setLatestReveal(null);
    setInlineError(null);
    setInputValue('');
    setDailyRank(null);
    setStage('ACTIVE');
  };

  const handleCopyResult = () => {
    const dodgedCount = history.filter((h) => h.status === 'SAFE').length;
    const tiles = history
      .map((h) => (h.status === 'SAFE' ? '🟩' : h.status === 'REPEATED' ? '🟥' : '🟨'))
      .join('');
    const header =
      mode === 'DAILY'
        ? `DJB Arcade · Do Not Repeat Daily #${dailyNumber}`
        : `DJB Arcade · Do Not Repeat (Endless Survival)`;
    const text = `${header}\nLevel Reached: ${history.length} · Dodged: ${dodgedCount} · Score: ${score.toLocaleString()}\nLives Left: ${'❤️'.repeat(lives)}${'🖤'.repeat(STARTING_LIVES - lives)}\n${tiles}`;
    navigator.clipboard?.writeText(text).catch(() => {});
    setCopiedShare(true);
    setTimeout(() => setCopiedShare(false), 1800);
  };

  const timeLeftSec = Math.max(0, timeLeftMs / 1000);
  const timerPercent = Math.max(
    0,
    Math.min(100, (timeLeftMs / (activeLevel.durationSec * 1000)) * 100)
  );
  const isUrgent = timeLeftSec <= 4;
  const catMeta = NOREPEAT_CATEGORIES.find((c) => c.id === activeLevel.prompt.category);

  return (
    <div className="min-h-[100dvh] w-full min-w-0 bg-[#05070E] text-slate-100 flex flex-col">
      {/* Top Krillion-Style Focused Telemetry Bar */}
      <header className="sticky top-0 z-30 w-full border-b border-white/[0.08] bg-[#060913]/95 backdrop-blur-xl">
        <div className="w-full max-w-4xl mx-auto px-3 sm:px-6 h-14 sm:h-16 flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={onExit}
            className="px-2.5 sm:px-3 py-1.5 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] border border-white/[0.09] text-xs font-bold text-slate-300 hover:text-white inline-flex items-center gap-1.5 transition-colors cursor-pointer shrink-0"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Exit</span>
          </button>

          {/* Center Progress / Mode Pill */}
          <div className="flex flex-col items-center min-w-0">
            <span className="text-[10px] font-mono font-bold uppercase tracking-[0.16em] text-orange-400 inline-flex items-center gap-1">
              {mode === 'DAILY' ? (
                <>
                  <Calendar className="w-3 h-3" />
                  Daily #{dailyNumber} · Level {activeLevel.level}/{NOREPEAT_DAILY_LEVELS}
                </>
              ) : (
                <>
                  <InfinityIcon className="w-3 h-3" />
                  Endless · Level {activeLevel.level}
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
                      className={`h-1.5 w-3 sm:w-4 rounded-full transition-all ${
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
                  className={`w-4 h-4 sm:w-4.5 sm:h-4.5 transition-all ${
                    idx < lives
                      ? 'text-rose-500 fill-rose-500 drop-shadow-[0_0_8px_rgba(244,63,94,0.45)]'
                      : 'text-slate-700'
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
      <div className="flex-1 w-full max-w-3xl mx-auto px-3 sm:px-6 py-5 sm:py-8 flex flex-col justify-center">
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
                      : `Run Complete · Reached Level ${history.length}`}
                  </span>
                </div>

                <div>
                  <h1 className="text-3xl sm:text-4xl font-display font-bold text-white tracking-tight">
                    {score.toLocaleString()} <span className="text-orange-400">PTS</span>
                  </h1>
                  <p className="text-xs sm:text-sm text-slate-400 mt-1">
                    {lives > 0
                      ? 'You outsmarted the System across all 10 daily levels!'
                      : 'All 3 lives depleted — review every System Word below.'}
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
                      <span>Play Again</span>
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

            {/* Krillion-style Expandable Answer Sheet */}
            <NoRepeatAnswerSheet entries={history} />
          </div>
        ) : (
          <div className="space-y-5 w-full min-w-0 animate-fadeIn">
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
                <span className="hidden sm:inline text-slate-600">(reading included)</span>
              </span>
            </div>

            {/* Center Prompt Stage Card */}
            <div className="rounded-3xl obsidian-panel bg-obsidian-grid overflow-hidden relative">
              <div
                className={`h-1.5 transition-all duration-75 ${
                  stage === 'REVEAL'
                    ? latestReveal?.status === 'SAFE'
                      ? 'bg-lime-400'
                      : 'bg-rose-500'
                    : isUrgent
                    ? 'bg-gradient-to-r from-rose-500 to-red-500'
                    : 'bg-gradient-to-r from-orange-400 via-amber-400 to-lime-400'
                }`}
                style={{ width: stage === 'ACTIVE' ? `${timerPercent}%` : '100%' }}
              />

              <div className="p-5 sm:p-8 space-y-6">
                <div className="flex items-start justify-between gap-4">
                  <div className="space-y-2 min-w-0">
                    <span className="text-[10px] font-mono font-bold uppercase tracking-[0.2em] text-orange-400 flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5 shrink-0" />
                      System Hint · Level {activeLevel.level}
                    </span>
                    <h2 className="text-xl sm:text-3xl font-display font-bold text-white leading-snug">
                      {activeLevel.prompt.prompt}
                    </h2>
                    <p className="text-xs text-slate-400">
                      The System has secretly locked 1 popular answer. Type a different valid match before time runs out!
                    </p>
                  </div>

                  {/* Live Countdown Badge */}
                  {stage === 'ACTIVE' && (
                    <div
                      className={`shrink-0 w-16 h-16 sm:w-20 sm:h-20 rounded-2xl border flex flex-col items-center justify-center font-mono transition-colors ${
                        isUrgent
                          ? 'border-rose-500/70 bg-rose-500/20 text-rose-200 animate-pulse'
                          : 'border-orange-400/35 bg-orange-500/10 text-orange-200'
                      }`}
                    >
                      <span className="text-xl sm:text-2xl font-black tabular-nums leading-none">
                        {timeLeftSec.toFixed(1)}
                      </span>
                      <span className="text-[9px] uppercase tracking-widest opacity-80 mt-0.5">
                        SEC
                      </span>
                    </div>
                  )}
                </div>

                {/* ACTIVE INPUT OR REVEAL VERDICT */}
                {stage === 'ACTIVE' ? (
                  <form onSubmit={handleSubmit} className="space-y-2.5">
                    {inlineError && (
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
                        value={inputValue}
                        onChange={(e) => {
                          setInputValue(e.target.value);
                          if (inlineError) setInlineError(null);
                        }}
                        autoComplete="off"
                        autoCorrect="off"
                        spellCheck={false}
                        placeholder="Type one valid answer..."
                        className="flex-1 min-w-0 px-4 py-3.5 rounded-2xl bg-[#05070E]/95 border border-white/[0.15] focus:border-orange-400 outline-none text-sm sm:text-base font-bold text-white placeholder:text-slate-500"
                      />
                      <button
                        type="submit"
                        className="px-6 py-3.5 rounded-2xl bg-gradient-to-r from-orange-500 to-rose-500 hover:from-orange-400 hover:to-rose-400 text-slate-950 font-black uppercase tracking-wider text-xs sm:text-sm inline-flex items-center justify-center gap-2 shadow-lg shadow-orange-500/25 active:scale-[0.98] transition-all cursor-pointer shrink-0"
                      >
                        <span>Lock In</span>
                        <Send className="w-4 h-4" />
                      </button>
                    </div>
                  </form>
                ) : (
                  latestReveal && (
                    <div className="space-y-4 animate-fadeIn">
                      {/* Dramatic System vs You Comparison Card */}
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
                                ? `SAFE! Dodged the System`
                                : latestReveal.status === 'REPEATED'
                                ? `REPEATED SYSTEM WORD · -1 LIFE`
                                : `TIME'S UP · -1 LIFE`}
                            </span>
                          </div>

                          {latestReveal.pointsAwarded > 0 && (
                            <span className="px-3 py-1 rounded-full bg-lime-500/20 border border-lime-400/40 font-mono font-black text-xs text-lime-200 inline-flex items-center gap-1">
                              <Zap className="w-3.5 h-3.5" />+{latestReveal.pointsAwarded} PTS
                            </span>
                          )}
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <div className="rounded-xl bg-black/50 border border-rose-500/35 p-3.5">
                            <span className="text-[10px] font-mono uppercase tracking-widest text-rose-400 font-bold block">
                              System&apos;s Secret Word
                            </span>
                            <div className="text-lg sm:text-xl font-display font-black text-white mt-1 flex items-center justify-between gap-2">
                              <span>{latestReveal.systemWord}</span>
                              <span className="text-[9px] font-mono uppercase px-2 py-0.5 rounded bg-rose-500/20 text-rose-300 border border-rose-400/30">
                                {latestReveal.systemWordRarity}
                              </span>
                            </div>
                          </div>

                          <div className="rounded-xl bg-black/50 border border-white/[0.12] p-3.5">
                            <span className="text-[10px] font-mono uppercase tracking-widest text-slate-400 font-bold block">
                              Your Locked Answer
                            </span>
                            <div className="text-lg sm:text-xl font-display font-black text-white mt-1 flex items-center justify-between gap-2">
                              <span>{latestReveal.playerAnswer || '— No Answer —'}</span>
                              {latestReveal.playerRarity && (
                                <span className="text-[9px] font-mono uppercase px-2 py-0.5 rounded bg-lime-500/20 text-lime-300 border border-lime-400/30">
                                  {latestReveal.playerRarity}
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Explicit Next Level CTA (Krillion Flow) */}
                      <button
                        type="button"
                        onClick={handleAdvance}
                        className="w-full py-3.5 px-6 rounded-2xl bg-gradient-to-r from-orange-500 to-rose-500 hover:from-orange-400 hover:to-rose-400 text-slate-950 font-black uppercase tracking-[0.18em] text-xs sm:text-sm inline-flex items-center justify-center gap-2 shadow-lg shadow-orange-500/25 active:scale-[0.99] transition-all cursor-pointer"
                      >
                        <span>
                          {lives <= 0
                            ? 'View Run Summary'
                            : mode === 'DAILY' && activeLevel.level >= NOREPEAT_DAILY_LEVELS
                            ? 'Finish Daily Challenge'
                            : `Next Level (${getNoRepeatTimerForLevel(activeLevel.level + 1, 15, 5)}s Clock)`}
                        </span>
                        <ArrowRight className="w-4 h-4" />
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
