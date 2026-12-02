import {
  getLyricsDailyDateKey,
  LYRICS_DAILY_QUESTIONS,
  LyricsDailyLeaderboardEntry,
} from '@wordchain/shared';
import { eq } from 'drizzle-orm';
import { Router } from 'express';
import { getDb } from '../../db/index.js';
import { playerProfiles, users } from '../../db/schema.js';
import { requireAuth } from '../../middleware/auth.middleware.js';
import { RankingService } from '../ranking/RankingService.js';

export const lyricsRouter = Router();

interface StoredDailyEntry {
  userId: string;
  username: string;
  score: number;
  correctCount: number;
  totalQuestions: number;
  bestStreak: number;
  avgAnswerTimeMs: number;
  submittedAtUtc: number;
}

// In-memory keyed by YYYY-MM-DD -> userId -> best/first run
const dailyBoards = new Map<string, Map<string, StoredDailyEntry>>();

function getBoardForDate(dateKey: string): Map<string, StoredDailyEntry> {
  let board = dailyBoards.get(dateKey);
  if (!board) {
    board = new Map();
    dailyBoards.set(dateKey, board);
    // Prune older dates beyond 7 days
    if (dailyBoards.size > 7) {
      const oldestKey = Array.from(dailyBoards.keys()).sort()[0];
      if (oldestKey && oldestKey !== dateKey) {
        dailyBoards.delete(oldestKey);
      }
    }
  }
  return board;
}

/**
 * GET /api/lyrics/daily-leaderboard?date=YYYY-MM-DD
 */
lyricsRouter.get('/daily-leaderboard', (req, res) => {
  const dateKey =
    typeof req.query.date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(req.query.date)
      ? req.query.date
      : getLyricsDailyDateKey();

  const board = getBoardForDate(dateKey);
  const sorted = Array.from(board.values())
    .sort((a, b) => b.score - a.score || b.correctCount - a.correctCount || a.avgAnswerTimeMs - b.avgAnswerTimeMs)
    .slice(0, 50);

  const entries: LyricsDailyLeaderboardEntry[] = sorted.map((entry, idx) => ({
    rank: idx + 1,
    ...entry,
  }));

  res.json({ dateKey, entries });
});

/**
 * POST /api/lyrics/daily-score
 * Records a player's daily challenge score and awards persistent Account XP once per day.
 */
lyricsRouter.post('/daily-score', requireAuth, async (req, res) => {
  try {
    const userId = req.user!.userId;
    const dateKey = getLyricsDailyDateKey();
    const score = Math.max(0, Math.min(10000, Math.round(Number(req.body?.score) || 0)));
    const correctCount = Math.max(0, Math.min(LYRICS_DAILY_QUESTIONS, Math.round(Number(req.body?.correctCount) || 0)));
    const bestStreak = Math.max(0, Math.min(LYRICS_DAILY_QUESTIONS, Math.round(Number(req.body?.bestStreak) || 0)));
    const avgAnswerTimeMs = Math.max(200, Math.min(60000, Math.round(Number(req.body?.avgAnswerTimeMs) || 5000)));
    const xpEarned = Math.max(25, Math.min(500, Math.round(Number(req.body?.xpEarned) || 100)));

    const db = await getDb();
    const [userRow] = await db.select().from(users).where(eq(users.id, userId));
    const username = userRow?.displayName || userRow?.username || 'Player';

    const board = getBoardForDate(dateKey);
    const alreadySubmitted = board.has(userId);
    const existing = board.get(userId);

    if (!existing || score > existing.score) {
      board.set(userId, {
        userId,
        username,
        score,
        correctCount,
        totalQuestions: LYRICS_DAILY_QUESTIONS,
        bestStreak,
        avgAnswerTimeMs,
        submittedAtUtc: Date.now(),
      });
    }

    // Grant persistent Account XP only on first Daily completion of the day
    if (!alreadySubmitted) {
      const [profile] = await db.select().from(playerProfiles).where(eq(playerProfiles.userId, userId));
      if (profile) {
        const newXp = profile.lifetimeXp + xpEarned;
        const { level } = RankingService.calculateAccountLevel(newXp);
        await db
          .update(playerProfiles)
          .set({
            lifetimeXp: newXp,
            accountLevel: level,
          })
          .where(eq(playerProfiles.userId, userId));
      }
    }

    const sorted = Array.from(board.values()).sort(
      (a, b) => b.score - a.score || b.correctCount - a.correctCount || a.avgAnswerTimeMs - b.avgAnswerTimeMs
    );
    const rank = sorted.findIndex((e) => e.userId === userId) + 1;

    res.json({
      dateKey,
      rank,
      alreadySubmitted,
      entries: sorted.slice(0, 50).map((e, idx) => ({ rank: idx + 1, ...e })),
    });
  } catch (err) {
    console.error('[LyricsRoutes] Daily score error:', err);
    res.status(500).json({ error: 'Failed to submit daily score' });
  }
});

/**
 * POST /api/lyrics/solo-xp
 * Persists modest Account XP for authenticated Solo Classic / Time Attack / Survival completions.
 */
lyricsRouter.post('/solo-xp', requireAuth, async (req, res) => {
  try {
    const userId = req.user!.userId;
    const xpEarned = Math.max(0, Math.min(350, Math.round(Number(req.body?.xpEarned) || 0)));
    if (xpEarned <= 0) {
      res.json({ ok: true, xpAdded: 0 });
      return;
    }

    const db = await getDb();
    const [profile] = await db.select().from(playerProfiles).where(eq(playerProfiles.userId, userId));
    if (profile) {
      const newXp = profile.lifetimeXp + xpEarned;
      const { level } = RankingService.calculateAccountLevel(newXp);
      await db
        .update(playerProfiles)
        .set({
          lifetimeXp: newXp,
          accountLevel: level,
        })
        .where(eq(playerProfiles.userId, userId));
      res.json({ ok: true, xpAdded: xpEarned, lifetimeXp: newXp, accountLevel: level });
      return;
    }
    res.json({ ok: true, xpAdded: 0 });
  } catch (err) {
    console.error('[LyricsRoutes] Solo XP error:', err);
    res.status(500).json({ error: 'Failed to record solo XP' });
  }
});
