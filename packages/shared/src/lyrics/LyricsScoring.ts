import { LYRICS_DAILY_REWARD_COINS, LyricsSoloMode } from '../types/lyrics.types.js';

export interface LyricsRoundScoreInput {
  isCorrect: boolean;
  answerTimeMs: number;
  timeLimitMs: number;
  streakAfter: number;
}

export interface LyricsRoundScoreBreakdown {
  basePoints: number;
  speedBonus: number;
  streakBonus: number;
  totalPoints: number;
}

/**
 * Computes deterministic points for a single lyric question.
 * - Base: 100 pts
 * - Speed bonus: up to 150 pts linearly scaled by remaining clock
 * - Streak bonus: +25 pts per consecutive hit (capped at 10x = +250 pts)
 */
export function calculateLyricsRoundPoints(input: LyricsRoundScoreInput): LyricsRoundScoreBreakdown {
  if (!input.isCorrect) {
    return { basePoints: 0, speedBonus: 0, streakBonus: 0, totalPoints: 0 };
  }

  const basePoints = 100;
  const clampedLimit = Math.max(1000, input.timeLimitMs);
  const clampedElapsed = Math.max(0, Math.min(clampedLimit, input.answerTimeMs));
  const remainingRatio = Math.max(0, (clampedLimit - clampedElapsed) / clampedLimit);
  const speedBonus = Math.round(remainingRatio * 150);
  const streakBonus = Math.min(Math.max(0, input.streakAfter - 1), 10) * 25;

  return {
    basePoints,
    speedBonus,
    streakBonus,
    totalPoints: basePoints + speedBonus + streakBonus,
  };
}

export interface LyricsRewardsInput {
  mode: LyricsSoloMode | 'MULTIPLAYER' | 'RANKED';
  correctCount: number;
  totalQuestions: number;
  score: number;
  bestStreak: number;
  alreadyCompletedDaily?: boolean;
}

export interface LyricsRewardsOutput {
  xpEarned: number;
  coinsEarned: number;
}

/**
 * Computes Experience (XP) and Coins earned at the end of a Guess The Lyrics run.
 */
export function calculateLyricsRewards(input: LyricsRewardsInput): LyricsRewardsOutput {
  const accuracy = input.totalQuestions > 0 ? input.correctCount / input.totalQuestions : 0;
  const baseXp = input.correctCount * 18 + input.bestStreak * 8 + Math.round(accuracy * 60);
  const modeMultiplier =
    input.mode === 'RANKED' ? 1.35 : input.mode === 'DAILY' ? 1.25 : input.mode === 'MULTIPLAYER' ? 1.2 : 1;

  const xpEarned = Math.max(25, Math.round(baseXp * modeMultiplier));

  let coinsEarned = Math.max(15, input.correctCount * 8 + input.bestStreak * 3);
  if (input.mode === 'DAILY') {
    coinsEarned = input.alreadyCompletedDaily
      ? Math.round(coinsEarned * 0.5)
      : LYRICS_DAILY_REWARD_COINS + input.correctCount * 5;
  } else if (input.mode === 'RANKED' || input.mode === 'MULTIPLAYER') {
    coinsEarned += 40;
  }

  return { xpEarned, coinsEarned };
}

/**
 * Returns a deterministic YYYY-MM-DD key in UTC+8 (Philippine Standard Time) so all players
 * get the exact same Daily Challenge set on the same calendar day.
 */
export function getLyricsDailyDateKey(now: Date = new Date()): string {
  const phMs = now.getTime() + 8 * 60 * 60 * 1000;
  const d = new Date(phMs);
  const year = d.getUTCFullYear();
  const month = String(d.getUTCMonth() + 1).padStart(2, '0');
  const day = String(d.getUTCDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function getLyricsResultHeadline(accuracyPct: number, score: number): string {
  if (accuracyPct >= 95 || score >= 3000) return 'LEGENDARY!';
  if (accuracyPct >= 80) return 'AMAZING!';
  if (accuracyPct >= 60) return 'GREAT RUN!';
  if (accuracyPct >= 40) return 'SOLID GROOVE!';
  return 'KEEP SINGING!';
}
