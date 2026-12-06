import {
  buildLyricsChoices,
  calculateLyricsRewards,
  calculateLyricsRoundPoints,
  drawLyricsDeck,
  getDailyLyricsDeck,
  getLyricsCategoryLabel,
  getLyricsDailyDateKey,
  LYRICS_SURVIVAL_LIVES,
  LYRICS_TIME_ATTACK_SEC,
  LyricsCategoryId,
  LyricsDifficultyFilter,
  LyricsPreparedChoiceSet,
  LyricsQuestion,
  LyricsSoloMode,
} from '@wordchain/shared';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { LyricsGameplayView } from '../components/lyrics/LyricsGameplayView.js';
import { LyricsResultsView, LyricsReviewEntry } from '../components/lyrics/LyricsResultsView.js';
import { LyricsWaveform } from '../components/lyrics/LyricsWaveform.js';
import { useAuth } from '../context/AuthContext.js';
import { api } from '../services/api.js';
import {
  consumeLyricsHint,
  loadLyricsWallet,
  recordLyricsRunRewards,
} from '../utils/lyricsWallet.js';
import { soundManager } from '../utils/sound.js';

interface LyricsSoloArenaProps {
  mode: LyricsSoloMode;
  category: LyricsCategoryId;
  difficulty: LyricsDifficultyFilter;
  onExit: () => void;
}

type SoloStage = 'COUNTDOWN' | 'PLAYING' | 'RESULTS';

const MODE_TITLES: Record<LyricsSoloMode, string> = {
  CLASSIC: 'CLASSIC MODE',
  TIME_ATTACK: 'TIME ATTACK',
  SURVIVAL: 'SURVIVAL MODE',
  DAILY: 'DAILY CHALLENGE',
};

const PER_QUESTION_SEC: Record<LyricsSoloMode, number> = {
  CLASSIC: 15,
  TIME_ATTACK: 60,
  SURVIVAL: 15,
  DAILY: 15,
};

export const LyricsSoloArena: React.FC<LyricsSoloArenaProps> = ({
  mode,
  category,
  difficulty,
  onExit,
}) => {
  const { user, refreshUser } = useAuth();
  const [wallet, setWallet] = useState(() => loadLyricsWallet(user?.id));
  const [stage, setStage] = useState<SoloStage>('COUNTDOWN');
  const [countdown, setCountdown] = useState<number>(3);

  const [deck, setDeck] = useState<LyricsQuestion[]>([]);
  const [idx, setIdx] = useState(0);
  const [choiceSet, setChoiceSet] = useState<LyricsPreparedChoiceSet | null>(null);
  const [selectedChoice, setSelectedChoice] = useState<number | null>(null);
  const [revealedCorrect, setRevealedCorrect] = useState<number | null>(null);
  const [eliminatedIndices, setEliminatedIndices] = useState<number[]>([]);
  const [pointsDeltaFlash, setPointsDeltaFlash] = useState<number | null>(null);
  const [timeDeltaFlash, setTimeDeltaFlash] = useState<{ text: string; positive: boolean } | null>(null);

  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [lives, setLives] = useState<number>(LYRICS_SURVIVAL_LIVES);
  const [timeLeftSec, setTimeLeftSec] = useState<number>(
    mode === 'TIME_ATTACK' ? LYRICS_TIME_ATTACK_SEC : PER_QUESTION_SEC[mode]
  );
  const [reviewEntries, setReviewEntries] = useState<LyricsReviewEntry[]>([]);
  const [progressStates, setProgressStates] = useState<('pending' | 'current' | 'correct' | 'wrong')[]>([]);
  const [totalAnswerTimeMs, setTotalAnswerTimeMs] = useState(0);

  const [finalRewards, setFinalRewards] = useState<{ xp: number; coins: number; dailyRank?: number | null }>({
    xp: 0,
    coins: 0,
    dailyRank: null,
  });

  const questionStartMsRef = useRef<number>(Date.now());
  const advanceTimerRef = useRef<number | null>(null);
  const hasFinishedRef = useRef<boolean>(false);

  const initSession = useCallback(() => {
    if (advanceTimerRef.current) window.clearTimeout(advanceTimerRef.current);
    hasFinishedRef.current = false;

    const todayKey = getLyricsDailyDateKey();
    const newDeck =
      mode === 'DAILY'
        ? getDailyLyricsDeck(todayKey)
        : mode === 'CLASSIC'
        ? drawLyricsDeck({ category, difficulty, count: 10 })
        : mode === 'SURVIVAL'
        ? drawLyricsDeck({ category, difficulty: 'ALL', count: 50, escalateDifficulty: true })
        : drawLyricsDeck({ category, difficulty, count: 60 });

    setDeck(newDeck);
    setIdx(0);
    setChoiceSet(
      newDeck[0]
        ? buildLyricsChoices(newDeck[0], mode === 'DAILY' ? todayKey : `${Date.now()}-0`)
        : null
    );
    setSelectedChoice(null);
    setRevealedCorrect(null);
    setEliminatedIndices([]);
    setPointsDeltaFlash(null);
    setTimeDeltaFlash(null);
    setScore(0);
    setStreak(0);
    setBestStreak(0);
    setLives(LYRICS_SURVIVAL_LIVES);
    setTimeLeftSec(mode === 'TIME_ATTACK' ? LYRICS_TIME_ATTACK_SEC : PER_QUESTION_SEC[mode]);
    setReviewEntries([]);
    setTotalAnswerTimeMs(0);
    setProgressStates(
      mode === 'CLASSIC' || mode === 'DAILY'
        ? Array.from({ length: newDeck.length }, (_, i) => (i === 0 ? 'current' : 'pending'))
        : []
    );
    setCountdown(3);
    setStage('COUNTDOWN');
    setWallet(loadLyricsWallet(user?.id));
  }, [mode, category, difficulty, user?.id]);

  useEffect(() => {
    initSession();
    return () => {
      if (advanceTimerRef.current) window.clearTimeout(advanceTimerRef.current);
    };
  }, [initSession]);

  // 3 - 2 - 1 - GO! Countdown (Reference Image 8)
  useEffect(() => {
    if (stage !== 'COUNTDOWN') return;
    if (countdown <= 0) {
      questionStartMsRef.current = Date.now();
      soundManager.playBriefingReveal();
      setStage('PLAYING');
      return;
    }
    const id = window.setTimeout(() => setCountdown((c) => c - 1), 650);
    return () => window.clearTimeout(id);
  }, [stage, countdown]);

  const finishRun = useCallback(
    (finalScore: number, finalBestStreak: number, entries: LyricsReviewEntry[], totalTimeMs: number) => {
      if (hasFinishedRef.current) return;
      hasFinishedRef.current = true;
      if (advanceTimerRef.current) window.clearTimeout(advanceTimerRef.current);

      const correctCount = entries.filter((e) => e.isCorrect).length;
      const totalQ = Math.max(1, entries.length);
      const avgMs = Math.round(totalTimeMs / totalQ);

      const currentWallet = loadLyricsWallet(user?.id);
      const alreadyDaily = currentWallet.dailyCompletedDate === getLyricsDailyDateKey();
      const rewards = calculateLyricsRewards({
        mode,
        correctCount,
        totalQuestions: entries.length,
        score: finalScore,
        bestStreak: finalBestStreak,
        alreadyCompletedDaily: alreadyDaily,
      });

      const updatedWallet = recordLyricsRunRewards(user?.id, {
        coinsEarned: rewards.coinsEarned,
        score: finalScore,
        correctCount,
        answeredCount: entries.length,
        bestStreak: finalBestStreak,
        isDaily: mode === 'DAILY',
      });
      setWallet(updatedWallet);
      setFinalRewards({ xp: rewards.xpEarned, coins: rewards.coinsEarned, dailyRank: null });
      soundManager.playVictory();
      setStage('RESULTS');

      // Persist XP & Daily Score to backend when logged in
      if (user) {
        if (mode === 'DAILY') {
          api.lyrics
            .submitDailyScore({
              score: finalScore,
              correctCount,
              bestStreak: finalBestStreak,
              avgAnswerTimeMs: avgMs,
              xpEarned: rewards.xpEarned,
            })
            .then((res) => {
              if (res?.rank) {
                setFinalRewards((prev) => ({ ...prev, dailyRank: res.rank }));
              }
              refreshUser().catch(() => {});
            })
            .catch(() => {});
        } else {
          api.lyrics
            .submitSoloXp(rewards.xpEarned)
            .then(() => refreshUser().catch(() => {}))
            .catch(() => {});
        }
      }
    },
    [mode, user, refreshUser]
  );

  // Active Clock (Global 60s for Time Attack, per-question 15s for Classic/Survival/Daily)
  useEffect(() => {
    if (stage !== 'PLAYING') return;
    if (mode !== 'TIME_ATTACK' && revealedCorrect !== null) return;

    const id = window.setInterval(() => {
      setTimeLeftSec((prev) => {
        const next = Math.max(0, +(prev - 0.1).toFixed(1));
        return next;
      });
    }, 100);
    return () => window.clearInterval(id);
  }, [stage, mode, revealedCorrect]);

  // Handle clock expiration
  useEffect(() => {
    if (stage !== 'PLAYING' || timeLeftSec > 0) return;
    if (mode === 'TIME_ATTACK') {
      finishRun(score, bestStreak, reviewEntries, totalAnswerTimeMs);
    } else if (revealedCorrect === null) {
      handleAnswer(-1);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stage, timeLeftSec, mode, revealedCorrect]);

  const currentQuestion = deck[idx];

  const handleAnswer = (choiceIndex: number) => {
    if (stage !== 'PLAYING' || !currentQuestion || !choiceSet || revealedCorrect !== null) return;

    const elapsedMs = Math.max(150, Date.now() - questionStartMsRef.current);
    const isCorrect = choiceIndex === choiceSet.correctIndex;
    const nextStreak = isCorrect ? streak + 1 : 0;
    const nextBest = Math.max(bestStreak, nextStreak);
    const timeLimitMs = (mode === 'TIME_ATTACK' ? 12 : PER_QUESTION_SEC[mode]) * 1000;

    const pts = calculateLyricsRoundPoints({
      isCorrect,
      answerTimeMs: elapsedMs,
      timeLimitMs,
      streakAfter: nextStreak,
    }).totalPoints;

    const nextScore = score + pts;
    const nextTotalTime = totalAnswerTimeMs + elapsedMs;
    const nextLives = mode === 'SURVIVAL' && !isCorrect ? lives - 1 : lives;

    if (isCorrect) {
      soundManager.playTriviaCorrect();
    } else {
      soundManager.playTriviaWrong();
    }

    setSelectedChoice(choiceIndex >= 0 ? choiceIndex : null);
    setRevealedCorrect(choiceSet.correctIndex);
    setScore(nextScore);
    setStreak(nextStreak);
    setBestStreak(nextBest);
    setLives(nextLives);
    setTotalAnswerTimeMs(nextTotalTime);
    setPointsDeltaFlash(isCorrect ? pts : null);

    // Time Attack +3s / -5s adjustment (Reference Image 6)
    if (mode === 'TIME_ATTACK') {
      const delta = isCorrect ? 3 : -5;
      setTimeLeftSec((prev) => Math.max(0, Math.min(90, +(prev + delta).toFixed(1))));
      setTimeDeltaFlash({ text: isCorrect ? '+3s' : '-5s', positive: isCorrect });
      window.setTimeout(() => setTimeDeltaFlash(null), 900);
    }

    const newEntry: LyricsReviewEntry = {
      roundNumber: reviewEntries.length + 1,
      songTitle: currentQuestion.songTitle,
      artist: currentQuestion.artist,
      year: currentQuestion.year,
      lyricLine1: currentQuestion.lyricLine1,
      lyricLine2: currentQuestion.lyricLine2,
      correctAnswer: currentQuestion.correctAnswer,
      pickedAnswer: choiceIndex >= 0 ? choiceSet.choices[choiceIndex] : null,
      isCorrect,
      pointsEarned: pts,
    };
    const nextEntries = [...reviewEntries, newEntry];
    setReviewEntries(nextEntries);

    if (progressStates.length > 0) {
      setProgressStates((prev) =>
        prev.map((st, i) => (i === idx ? (isCorrect ? 'correct' : 'wrong') : st))
      );
    }

    const delayMs = mode === 'TIME_ATTACK' ? 650 : 1450;
    advanceTimerRef.current = window.setTimeout(() => {
      const outOfLives = mode === 'SURVIVAL' && nextLives <= 0;
      const reachedEnd = idx + 1 >= deck.length;
      if (outOfLives || reachedEnd) {
        finishRun(nextScore, nextBest, nextEntries, nextTotalTime);
        return;
      }

      const nextIdx = idx + 1;
      const nextQ = deck[nextIdx];
      setIdx(nextIdx);
      setChoiceSet(
        buildLyricsChoices(
          nextQ,
          mode === 'DAILY' ? getLyricsDailyDateKey() : `${Date.now()}-${nextIdx}`
        )
      );
      setSelectedChoice(null);
      setRevealedCorrect(null);
      setEliminatedIndices([]);
      setPointsDeltaFlash(null);
      if (mode !== 'TIME_ATTACK') {
        setTimeLeftSec(PER_QUESTION_SEC[mode]);
      }
      if (progressStates.length > 0) {
        setProgressStates((prev) => prev.map((st, i) => (i === nextIdx ? 'current' : st)));
      }
      questionStartMsRef.current = Date.now();
    }, delayMs);
  };

  const handleUse5050 = () => {
    if (!choiceSet || eliminatedIndices.length > 0 || revealedCorrect !== null) return;
    const updated = consumeLyricsHint(user?.id);
    if (!updated) return;
    setWallet(updated);
    const wrongIndices = [0, 1, 2, 3].filter((i) => i !== choiceSet.correctIndex);
    // Shuffle and eliminate 2 wrong options
    const shuffled = [...wrongIndices].sort(() => Math.random() - 0.5);
    setEliminatedIndices(shuffled.slice(0, 2));
    soundManager.playChipLock();
  };

  const avgAnswerTimeSec =
    reviewEntries.length > 0 ? totalAnswerTimeMs / reviewEntries.length / 1000 : 0;

  return (
    <div className="min-h-[100dvh] flex items-center justify-center px-3 sm:px-4 py-4 sm:py-8 pb-safe bg-transparent">
      {/* 3 - 2 - 1 - GO! Countdown (Reference Image 8) */}
      {stage === 'COUNTDOWN' && (
        <div className="w-full max-w-md rounded-[30px] bg-[#0B0816] border border-violet-500/30 p-10 text-center space-y-6 shadow-[0_24px_80px_rgba(124,58,237,0.3)] animate-fadeIn">
          <LyricsWaveform theme={wallet.equippedTheme} barCount={19} heightPx={68} animated />
          <div className="space-y-1">
            <span className="text-xs font-mono font-bold uppercase tracking-[0.2em] text-violet-300">
              {MODE_TITLES[mode]} · {getLyricsCategoryLabel(category)}
            </span>
            <div className="text-7xl font-display font-black text-white animate-pulse">
              {countdown > 0 ? countdown : 'GO!'}
            </div>
          </div>
          <p className="text-xs text-slate-400">Get ready to finish the line...</p>
        </div>
      )}

      {/* ACTIVE GAMEPLAY (Reference Image 5) */}
      {stage === 'PLAYING' && currentQuestion && choiceSet && (
        <LyricsGameplayView
          modeTitle={MODE_TITLES[mode]}
          questionNumber={idx + 1}
          totalQuestions={mode === 'CLASSIC' || mode === 'DAILY' ? deck.length : undefined}
          progressStates={progressStates}
          score={score}
          streak={streak}
          timeLeftSec={timeLeftSec}
          timeLimitSec={mode === 'TIME_ATTACK' ? LYRICS_TIME_ATTACK_SEC : PER_QUESTION_SEC[mode]}
          timeDeltaFlash={timeDeltaFlash}
          livesRemaining={mode === 'SURVIVAL' ? lives : undefined}
          maxLives={LYRICS_SURVIVAL_LIVES}
          lyricLine1={currentQuestion.lyricLine1}
          lyricLine2={currentQuestion.lyricLine2}
          difficulty={currentQuestion.difficulty}
          badgeHint={
            currentQuestion.difficulty === 'HARD' || mode === 'DAILY'
              ? `${currentQuestion.eraLabel}`
              : currentQuestion.artist.toLowerCase() === currentQuestion.eraLabel.toLowerCase()
              ? `${currentQuestion.artist} (${currentQuestion.year})`
              : `${currentQuestion.artist} · ${currentQuestion.eraLabel}`
          }
          choices={choiceSet.choices}
          selectedChoiceIndex={selectedChoice}
          revealedCorrectIndex={revealedCorrect}
          revealedSongMeta={
            revealedCorrect !== null
              ? {
                  songTitle: currentQuestion.songTitle,
                  artist: currentQuestion.artist,
                  year: currentQuestion.year,
                }
              : null
          }
          eliminatedIndices={eliminatedIndices}
          canUse5050={mode === 'CLASSIC' || mode === 'SURVIVAL'}
          hints5050Left={wallet.hints5050}
          onUse5050={handleUse5050}
          onSelectChoice={handleAnswer}
          onExit={onExit}
          waveformTheme={wallet.equippedTheme}
          pointsDeltaFlash={pointsDeltaFlash}
        />
      )}

      {/* GAME RESULTS SCREEN (Reference Image 3) */}
      {stage === 'RESULTS' && (
        <LyricsResultsView
          modeLabel={MODE_TITLES[mode]}
          totalScore={score}
          correctCount={reviewEntries.filter((e) => e.isCorrect).length}
          totalQuestions={reviewEntries.length}
          bestStreak={bestStreak}
          avgAnswerTimeSec={avgAnswerTimeSec}
          xpEarned={finalRewards.xp}
          coinsEarned={finalRewards.coins}
          dailyRank={finalRewards.dailyRank}
          reviewEntries={reviewEntries}
          onPlayAgain={initSession}
          onGoHome={onExit}
        />
      )}
    </div>
  );
};
