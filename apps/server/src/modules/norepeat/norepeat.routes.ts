import {
  getNoRepeatDailyDateKey,
  NOREPEAT_DAILY_LEVELS,
  NoRepeatDailyLeaderboardEntry,
} from '@wordchain/shared';
import { eq } from 'drizzle-orm';
import { Router } from 'express';
import { getDb } from '../../db/index.js';
import { playerProfiles, users } from '../../db/schema.js';
import { requireAuth } from '../../middleware/auth.middleware.js';
import { RankingService } from '../ranking/RankingService.js';

export const noRepeatRouter = Router();

interface StoredDailyEntry {
  userId: string;
  username: string;
  score: number;
  levelsCleared: number;
  livesRemaining: number;
  bestStreak: number;
  completedAt: string;
}

const dailyBoards = new Map<string, Map<string, StoredDailyEntry>>();

function getBoardForDate(dateKey: string): Map<string, StoredDailyEntry> {
  let board = dailyBoards.get(dateKey);
  if (!board) {
    board = new Map();
    dailyBoards.set(dateKey, board);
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
 * GET /api/v1/norepeat/daily-leaderboard?date=YYYY-MM-DD
 */
noRepeatRouter.get('/daily-leaderboard', (req, res) => {
  const dateKey =
    typeof req.query.date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(req.query.date)
      ? req.query.date
      : getNoRepeatDailyDateKey();

  const board = getBoardForDate(dateKey);
  const sorted = Array.from(board.values())
    .sort(
      (a, b) =>
        b.score - a.score ||
        b.levelsCleared - a.levelsCleared ||
        b.livesRemaining - a.livesRemaining
    )
    .slice(0, 50);

  const entries: NoRepeatDailyLeaderboardEntry[] = sorted.map((entry, idx) => ({
    rank: idx + 1,
    ...entry,
  }));

  res.json({ dateKey, entries });
});

/**
 * POST /api/v1/norepeat/daily-score
 */
noRepeatRouter.post('/daily-score', requireAuth, async (req, res) => {
  try {
    const userId = req.user!.userId;
    const dateKey = getNoRepeatDailyDateKey();
    const score = Math.max(0, Math.min(20000, Math.round(Number(req.body?.score) || 0)));
    const levelsCleared = Math.max(
      0,
      Math.min(NOREPEAT_DAILY_LEVELS, Math.round(Number(req.body?.levelsCleared) || 0))
    );
    const livesRemaining = Math.max(
      0,
      Math.min(5, Math.round(Number(req.body?.livesRemaining) || 0))
    );
    const bestStreak = Math.max(
      0,
      Math.min(NOREPEAT_DAILY_LEVELS, Math.round(Number(req.body?.bestStreak) || 0))
    );
    const xpEarned = Math.max(25, Math.min(400, Math.round(Number(req.body?.xpEarned) || 100)));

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
        levelsCleared,
        livesRemaining,
        bestStreak,
        completedAt: new Date().toISOString(),
      });
    }

    if (!alreadySubmitted) {
      const [profile] = await db
        .select()
        .from(playerProfiles)
        .where(eq(playerProfiles.userId, userId));
      if (profile) {
        const newXp = profile.lifetimeXp + xpEarned;
        const { level } = RankingService.calculateAccountLevel(newXp);
        await db
          .update(playerProfiles)
          .set({ lifetimeXp: newXp, accountLevel: level })
          .where(eq(playerProfiles.userId, userId));
      }
    }

    const sorted = Array.from(board.values()).sort(
      (a, b) =>
        b.score - a.score ||
        b.levelsCleared - a.levelsCleared ||
        b.livesRemaining - a.livesRemaining
    );
    const rank = sorted.findIndex((e) => e.userId === userId) + 1;

    res.json({
      dateKey,
      rank,
      alreadySubmitted,
      entries: sorted.slice(0, 50).map((e, idx) => ({ rank: idx + 1, ...e })),
    });
  } catch (err) {
    console.error('[NoRepeatRoutes] Daily score error:', err);
    res.status(500).json({ error: 'Failed to submit daily score' });
  }
});

/**
 * POST /api/v1/norepeat/solo-xp
 */
noRepeatRouter.post('/solo-xp', requireAuth, async (req, res) => {
  try {
    const userId = req.user!.userId;
    const xpEarned = Math.max(0, Math.min(350, Math.round(Number(req.body?.xpEarned) || 0)));
    if (xpEarned <= 0) {
      res.json({ ok: true, xpAdded: 0 });
      return;
    }

    const db = await getDb();
    const [profile] = await db
      .select()
      .from(playerProfiles)
      .where(eq(playerProfiles.userId, userId));
    if (profile) {
      const newXp = profile.lifetimeXp + xpEarned;
      const { level } = RankingService.calculateAccountLevel(newXp);
      await db
        .update(playerProfiles)
        .set({ lifetimeXp: newXp, accountLevel: level })
        .where(eq(playerProfiles.userId, userId));
      res.json({ ok: true, xpAdded: xpEarned, lifetimeXp: newXp, accountLevel: level });
      return;
    }
    res.json({ ok: true, xpAdded: 0 });
  } catch (err) {
    console.error('[NoRepeatRoutes] Solo XP error:', err);
    res.status(500).json({ error: 'Failed to record solo XP' });
  }
});
