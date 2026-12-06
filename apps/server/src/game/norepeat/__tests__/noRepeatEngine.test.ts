import {
  buildDailyNoRepeatRun,
  getNoRepeatPromptById,
  getNoRepeatTimerForLevel,
  NOREPEAT_CATEGORIES,
  NOREPEAT_DAILY_LEVELS,
  NOREPEAT_PROMPT_BANK,
  NoRepeatRoundResultPayload,
  pickWeightedSystemWord,
  validateNoRepeatAnswer,
} from '@wordchain/shared';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { NoRepeatGameRoom } from '../NoRepeatGameRoom.js';

describe('Do Not Repeat The Same Word As Mine — Shared Bank & Matcher', () => {
  it('provides 100+ curated prompts across all 6 themes including the red-flag country prompt', () => {
    expect(NOREPEAT_PROMPT_BANK.length).toBeGreaterThanOrEqual(100);
    expect(NOREPEAT_CATEGORIES).toHaveLength(6);

    for (const cat of NOREPEAT_CATEGORIES) {
      const catPrompts = NOREPEAT_PROMPT_BANK.filter((p) => p.category === cat.id);
      expect(catPrompts.length, `Category ${cat.id} should have >= 15 prompts`).toBeGreaterThanOrEqual(15);
    }

    const ids = new Set<string>();
    for (const prompt of NOREPEAT_PROMPT_BANK) {
      expect(ids.has(prompt.id), `Duplicate prompt id ${prompt.id}`).toBe(false);
      ids.add(prompt.id);
      expect(prompt.answers.length, `${prompt.id} should have >= 6 valid answers`).toBeGreaterThanOrEqual(6);
    }

    const redFlag = getNoRepeatPromptById('geo-01');
    expect(redFlag).toBeDefined();
    expect(redFlag!.prompt.toLowerCase()).toContain('red');
    expect(redFlag!.answers.some((a) => a.word === 'China' && a.rarity === 'COMMON')).toBe(true);
  });

  it('validates exact matches, aliases, and fuzzy typos while rejecting invalid entries', () => {
    const redFlag = getNoRepeatPromptById('geo-01')!;

    expect(validateNoRepeatAnswer(redFlag, 'China')).toMatchObject({
      valid: true,
      canonicalWord: 'China',
      matchType: 'EXACT',
    });
    expect(validateNoRepeatAnswer(redFlag, 'usa')).toMatchObject({
      valid: true,
      canonicalWord: 'United States',
      matchType: 'ALIAS',
    });
    expect(validateNoRepeatAnswer(redFlag, 'Phillipines')).toMatchObject({
      valid: true,
      canonicalWord: 'Philippines',
      matchType: 'FUZZY',
    });
    expect(validateNoRepeatAnswer(redFlag, 'Banana')).toMatchObject({
      valid: false,
      reason: 'NOT_MATCHED',
    });
    expect(validateNoRepeatAnswer(redFlag, '   ')).toMatchObject({
      valid: false,
      reason: 'EMPTY',
    });
  });

  it('reduces timer by 1s per level from 15s down to a 5s floor', () => {
    expect(getNoRepeatTimerForLevel(1)).toBe(15);
    expect(getNoRepeatTimerForLevel(2)).toBe(14);
    expect(getNoRepeatTimerForLevel(6)).toBe(10);
    expect(getNoRepeatTimerForLevel(11)).toBe(5);
    expect(getNoRepeatTimerForLevel(20)).toBe(5);
  });

  it('generates deterministic 10-level Daily runs for the same date key', () => {
    const runA = buildDailyNoRepeatRun('2026-12-07');
    const runB = buildDailyNoRepeatRun('2026-12-07');
    expect(runA).toHaveLength(NOREPEAT_DAILY_LEVELS);
    expect(runA.map((l) => l.prompt.id)).toEqual(runB.map((l) => l.prompt.id));
    expect(runA.map((l) => l.systemWord.word)).toEqual(runB.map((l) => l.systemWord.word));

    const weightedSample = pickWeightedSystemWord(getNoRepeatPromptById('geo-01')!, () => 0.01);
    expect(weightedSample.rarity).toBe('COMMON');
  });
});

describe('NoRepeatGameRoom — Authoritative Multiplayer Survival Engine', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('deducts 1 life ONLY from players who repeat the System Word (matching another player is safe) and allows retrying invalid guesses', () => {
    const roundResults: NoRepeatRoundResultPayload[] = [];
    const room = new NoRepeatGameRoom({
      mode: 'PRIVATE',
      hostUserId: 'p1',
      settings: { category: 'GEOGRAPHY', initialTimerSec: 15, minTimerSec: 5, startingLives: 3, maxLevels: 20 },
      phaseDurationsMs: { countdownMs: 0, revealMs: 2000 },
      rng: () => 0, // deterministically picks geo-01 and systemWord = China
      callbacks: {
        onRoundEnded: (payload) => roundResults.push(payload),
      },
    });

    room.addPlayer({ userId: 'p1', username: 'Alice', avatarId: 'a1', isReady: true });
    room.addPlayer({ userId: 'p2', username: 'Bob', avatarId: 'a2', isReady: true });
    room.addPlayer({ userId: 'p3', username: 'Cara', avatarId: 'a3', isReady: true });

    room.startMatch();
    expect(room.status).toBe('IN_PROGRESS');
    expect(room.getCurrentSystemWordForTest()).toBe('China');

    // Invalid answer should be rejected without locking player in
    const badRes = room.submitAnswer('p1', 'NotACountryXYZ');
    expect(badRes.accepted).toBe(false);
    expect(room.players.get('p1')?.hasLockedAnswer).toBe(false);

    // p1 repeats the System Word ("China"); p2 and p3 BOTH answer "Japan" (same as each other!)
    expect(room.submitAnswer('p1', 'china').accepted).toBe(true);
    expect(room.submitAnswer('p2', 'Japan').accepted).toBe(true);
    expect(room.submitAnswer('p3', 'Japan').accepted).toBe(true);

    // Early-reveals immediately once all 3 alive players lock in!
    expect(roundResults).toHaveLength(1);
    const res = roundResults[0];
    expect(res.systemWord).toBe('China');

    const o1 = res.outcomes.find((o) => o.userId === 'p1')!;
    const o2 = res.outcomes.find((o) => o.userId === 'p2')!;
    const o3 = res.outcomes.find((o) => o.userId === 'p3')!;

    expect(o1.status).toBe('REPEATED');
    expect(o1.lostLife).toBe(true);
    expect(o1.livesAfter).toBe(2);

    // Both p2 and p3 dodged the System Word -> both safe even though they picked the same word as each other
    expect(o2.status).toBe('SAFE');
    expect(o2.lostLife).toBe(false);
    expect(o2.livesAfter).toBe(3);
    expect(o2.pointsAwarded).toBeGreaterThan(0);

    expect(o3.status).toBe('SAFE');
    expect(o3.lostLife).toBe(false);
    expect(o3.livesAfter).toBe(3);

    // Advance past reveal -> Level 2 has reduced 14s timer
    vi.advanceTimersByTime(2000);
    expect(room.getSummary().roundState?.level).toBe(2);
    expect(room.getSummary().roundState?.durationSec).toBe(14);

    room.cleanup();
  });

  it('deducts 1 life on timeout, eliminates at 0 lives, declares Last One Standing, and resets cleanly on rematch', () => {
    let endedWinner: string | null = null;
    const room = new NoRepeatGameRoom({
      mode: 'PRIVATE',
      hostUserId: 'p1',
      settings: { category: 'GEOGRAPHY', initialTimerSec: 15, minTimerSec: 5, startingLives: 2, maxLevels: 20 },
      phaseDurationsMs: { countdownMs: 0, revealMs: 1000 },
      rng: () => 0,
      callbacks: {
        onMatchEnd: (winnerId) => {
          endedWinner = winnerId;
        },
      },
    });

    room.addPlayer({ userId: 'p1', username: 'Alice', avatarId: 'a1', isReady: true });
    room.addPlayer({ userId: 'p2', username: 'Bob', avatarId: 'a2', isReady: true });
    room.startMatch();

    // Level 1: p1 answers safely, p2 times out (-1 life -> 1 left)
    const prompt1 = room.getCurrentPromptForTest()!;
    const sys1 = room.getCurrentSystemWordForTest()!;
    const safe1 = prompt1.answers.find((a) => a.word !== sys1)!.word;
    expect(room.submitAnswer('p1', safe1).accepted).toBe(true);
    vi.advanceTimersByTime(15000); // p2 times out
    expect(room.players.get('p2')?.lives).toBe(1);

    // Advance to Level 2 (14s clock)
    vi.advanceTimersByTime(1000);
    const prompt2 = room.getCurrentPromptForTest()!;
    const sys2 = room.getCurrentSystemWordForTest()!;
    const safe2 = prompt2.answers.find((a) => a.word !== sys2)!.word;
    expect(room.submitAnswer('p1', safe2).accepted).toBe(true);
    vi.advanceTimersByTime(14000); // p2 times out again -> 0 lives -> eliminated!

    expect(room.players.get('p2')?.lives).toBe(0);
    expect(room.players.get('p2')?.isAlive).toBe(false);

    // After reveal delay, match ends with p1 as winner
    vi.advanceTimersByTime(1000);
    expect(room.status).toBe('FINISHED');
    expect(endedWinner).toBe('p1');

    // Rematch reset restores WAITING state, full lives, and host ready / guest unready
    expect(room.resetToLobby()).toBe(true);
    expect(room.status).toBe('WAITING');
    expect(room.players.get('p1')?.lives).toBe(2);
    expect(room.players.get('p2')?.lives).toBe(2);
    expect(room.players.get('p2')?.isAlive).toBe(true);
    expect(room.players.get('p1')?.isReady).toBe(true);
    expect(room.players.get('p2')?.isReady).toBe(false);

    room.cleanup();
  });
});
