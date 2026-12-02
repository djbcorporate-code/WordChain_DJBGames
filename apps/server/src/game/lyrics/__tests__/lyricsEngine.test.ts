import {
  buildLyricsChoices,
  calculateLyricsRewards,
  calculateLyricsRoundPoints,
  drawLyricsDeck,
  getDailyLyricsDeck,
  LYRICS_CATEGORIES,
  LYRICS_DAILY_QUESTIONS,
  LYRICS_DAILY_REWARD_COINS,
  LYRICS_QUESTION_BANK,
} from '@wordchain/shared';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { LyricsGameRoom } from '../LyricsGameRoom.js';

describe('Guess The Lyrics Shared Bank, Scoring & Room Engine', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  describe('Curated 230-Song Bank Integrity', () => {
    it('contains 230 unique songs across all 8 concrete categories with valid blanks and distinct choices', () => {
      expect(LYRICS_QUESTION_BANK).toHaveLength(230);
      expect(LYRICS_CATEGORIES).toHaveLength(8);

      const seenIds = new Set<string>();
      const countsByCategory = new Map<string, number>();

      for (const q of LYRICS_QUESTION_BANK) {
        expect(seenIds.has(q.id)).toBe(false);
        seenIds.add(q.id);

        expect(q.songTitle.trim().length).toBeGreaterThanOrEqual(1);
        expect(q.artist.trim().length).toBeGreaterThanOrEqual(2);
        expect(q.year).toBeGreaterThanOrEqual(1970);
        expect(q.year).toBeLessThanOrEqual(2026);
        expect(q.lyricLine1.trim().length).toBeGreaterThanOrEqual(4);
        expect(q.lyricLine2).toContain('____');
        expect(q.correctAnswer.trim().length).toBeGreaterThanOrEqual(1);
        expect(q.distractors).toHaveLength(3);

        const normalizedChoices = [q.correctAnswer, ...q.distractors].map((c) =>
          c.trim().toLowerCase()
        );
        expect(new Set(normalizedChoices).size).toBe(4);

        const prepared = buildLyricsChoices(q, 'test-seed');
        expect(prepared.choices).toHaveLength(4);
        expect(prepared.choices[prepared.correctIndex]).toBe(q.correctAnswer);

        countsByCategory.set(q.category, (countsByCategory.get(q.category) || 0) + 1);
      }

      expect(countsByCategory.get('OPM_2000_2026')).toBe(40);
      expect(countsByCategory.get('LEGENDS_AS_QUEEN_KR')).toBe(30);
      expect(countsByCategory.get('CLASSICS_80S')).toBe(25);
      expect(countsByCategory.get('CLASSICS_90S')).toBe(25);
      expect(countsByCategory.get('VEVO_2000S_2010S')).toBe(30);
      expect(countsByCategory.get('GEN_Z_2020S')).toBe(30);
      expect(countsByCategory.get('HUGOT_LOVE_SONGS')).toBe(25);
      expect(countsByCategory.get('ROCK_BANDS')).toBe(25);

      // Confirm requested spotlight legends are all represented
      const legends = LYRICS_QUESTION_BANK.filter((q) => q.category === 'LEGENDS_AS_QUEEN_KR');
      expect(legends.filter((q) => q.artist.includes('Air Supply')).length).toBe(10);
      expect(legends.filter((q) => q.artist === 'Queen').length).toBe(10);
      expect(legends.filter((q) => q.artist.includes('Kenny Rogers')).length).toBe(10);
    });

    it('produces deterministic Daily Challenge decks per date key and escalating Survival decks', () => {
      const dayA1 = getDailyLyricsDeck('2026-12-03');
      const dayA2 = getDailyLyricsDeck('2026-12-03');
      const dayB = getDailyLyricsDeck('2026-12-04');

      expect(dayA1).toHaveLength(LYRICS_DAILY_QUESTIONS);
      expect(dayA1.map((q) => q.id)).toEqual(dayA2.map((q) => q.id));
      expect(dayA1.map((q) => q.id)).not.toEqual(dayB.map((q) => q.id));

      const survivalDeck = drawLyricsDeck({
        category: 'OPM_2000_2026',
        difficulty: 'ALL',
        count: 30,
        escalateDifficulty: true,
      });
      expect(survivalDeck).toHaveLength(30);
      expect(survivalDeck[0].difficulty).toBe('EASY');
      expect(survivalDeck[survivalDeck.length - 1].difficulty).toBe('HARD');
    });
  });

  describe('Scoring & Rewards Engine', () => {
    it('awards base, speed, and streak bonuses accurately and rewards Daily Challenge coins', () => {
      const miss = calculateLyricsRoundPoints({
        isCorrect: false,
        answerTimeMs: 2000,
        timeLimitMs: 15000,
        streakAfter: 0,
      });
      expect(miss.totalPoints).toBe(0);

      const fastStreak = calculateLyricsRoundPoints({
        isCorrect: true,
        answerTimeMs: 0,
        timeLimitMs: 15000,
        streakAfter: 3,
      });
      expect(fastStreak.basePoints).toBe(100);
      expect(fastStreak.speedBonus).toBe(150);
      expect(fastStreak.streakBonus).toBe(50);
      expect(fastStreak.totalPoints).toBe(300);

      const dailyFirst = calculateLyricsRewards({
        mode: 'DAILY',
        correctCount: 9,
        totalQuestions: 10,
        score: 2450,
        bestStreak: 7,
        alreadyCompletedDaily: false,
      });
      expect(dailyFirst.coinsEarned).toBeGreaterThanOrEqual(LYRICS_DAILY_REWARD_COINS);
      expect(dailyFirst.xpEarned).toBeGreaterThan(100);
    });
  });

  describe('LyricsGameRoom Authoritative Lifecycle', () => {
    it('masks choices during QUESTION, resolves rounds early when all answer, scores streaks, and supports non-repeating rematches', () => {
      vi.useFakeTimers();

      let endedPayload: any = null;
      const room = new LyricsGameRoom({
        mode: 'PRIVATE',
        hostUserId: 'p1',
        settings: {
          category: 'LEGENDS_AS_QUEEN_KR',
          difficulty: 'ALL',
          questionCount: 10,
          timePerQuestionSec: 15,
        },
        resultDelayMs: 400,
        callbacks: {
          onMatchEnded: (payload) => {
            endedPayload = payload;
          },
        },
      });

      expect(room.roomCode.startsWith('LYR')).toBe(true);
      room.addPlayer({ userId: 'p1', username: 'Player01', avatarId: 'a1', tier: 'NURSERY', division: 3, isReady: true });
      room.addPlayer({ userId: 'p2', username: 'OPMKing', avatarId: 'a2', tier: 'NURSERY', division: 3, isReady: true });
      expect(room.startMatch()).toBe(true);

      expect(room.status).toBe('IN_PROGRESS');
      expect(room.phase).toBe('QUESTION');
      expect(room.roundNumber).toBe(1);

      // During QUESTION, correctIndex is NOT leaked in summary
      const p1View = room.getSummaryForUser('p1');
      expect(p1View.roundState?.choices).toHaveLength(4);
      expect(p1View.lastRoundResult).toBeUndefined();

      // Play all 10 rounds: p1 answers correctly fast, p2 picks a wrong answer on round 1 and times out on round 2
      for (let r = 1; r <= 10; r++) {
        expect(room.roundNumber).toBe(r);
        expect(room.phase).toBe('QUESTION');
        const correctIdx: number = (room as any).currentChoiceSet.correctIndex;
        const wrongIdx = (correctIdx + 1) % 4;

        vi.advanceTimersByTime(1500);
        expect(room.submitAnswer('p1', correctIdx)).toEqual({ accepted: true });
        expect(room.submitAnswer('p1', correctIdx)).toEqual({ accepted: false, reason: 'ALREADY_ANSWERED' });

        if (r === 2) {
          // Let p2 time out (1500ms + 13600ms = 15100ms -> inside 400ms ROUND_RESULT window)
          vi.advanceTimersByTime(13600);
        } else {
          expect(room.submitAnswer('p2', wrongIdx)).toEqual({ accepted: true });
        }

        expect(room.phase).toBe('ROUND_RESULT');
        const reveal = room.getSummaryForUser('p1');
        expect(reveal.lastRoundResult?.correctIndex).toBe(correctIdx);
        expect(reveal.lastRoundResult?.songTitle).toBeTruthy();

        vi.advanceTimersByTime(450);
      }

      expect(room.status).toBe('FINISHED');
      expect(endedPayload).toBeTruthy();
      expect(endedPayload.winnerId).toBe('p1');
      expect(endedPayload.standings[0].correctCount).toBe(10);
      expect(endedPayload.standings[0].bestStreak).toBe(10);
      expect(endedPayload.standings[1].score).toBe(0);

      // Rematch draws 10 fresh non-repeating songs from the 30-song Legends pool
      const firstMatchIds = new Set<string>((room as any).deck.map((q: any) => q.id));
      expect(room.resetToLobby()).toBe(true);
      room.setPlayerReady('p2', true);
      expect(room.startMatch()).toBe(true);
      const secondMatchIds: string[] = (room as any).deck.map((q: any) => q.id);
      expect(secondMatchIds.every((id) => !firstMatchIds.has(id))).toBe(true);

      room.cleanup();
    });
  });
});
