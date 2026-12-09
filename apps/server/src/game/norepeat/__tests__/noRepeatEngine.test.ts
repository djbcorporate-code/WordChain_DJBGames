import {
  buildDailyNoRepeatRun,
  getNoRepeatPromptById,
  getNoRepeatPromptsForCategory,
  getNoRepeatTimerForLevel,
  NOREPEAT_CATEGORIES,
  NOREPEAT_DAILY_LEVELS,
  NOREPEAT_DEFAULT_SETTINGS,
  NOREPEAT_PREP_COUNTDOWN_SEC,
  NOREPEAT_PROMPT_BANK,
  NoRepeatPrompt,
  NoRepeatRoundResultPayload,
  pickNextNoRepeatPrompt,
  pickWeightedSystemWord,
  validateNoRepeatAnswer,
} from '@wordchain/shared';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { NoRepeatGameRoom } from '../NoRepeatGameRoom.js';

describe('MindDodge shared bank and matcher', () => {
  it('provides at least 38 distinct prompts per theme and unique answers per prompt', () => {
    expect(NOREPEAT_PROMPT_BANK.length).toBeGreaterThanOrEqual(380);
    expect(NOREPEAT_CATEGORIES).toHaveLength(10);

    for (const cat of NOREPEAT_CATEGORIES) {
      const catPrompts = getNoRepeatPromptsForCategory(cat.id);
      expect(catPrompts.length, `Category ${cat.id} should have >= 38 prompts`).toBeGreaterThanOrEqual(38);
    }

    const ids = new Set<string>();
    const questionTexts = new Set<string>();
    for (const prompt of NOREPEAT_PROMPT_BANK) {
      expect(ids.has(prompt.id), `Duplicate prompt id ${prompt.id}`).toBe(false);
      ids.add(prompt.id);
      const normalizedQuestion = prompt.prompt.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
      expect(questionTexts.has(normalizedQuestion), `Duplicate question text in ${prompt.id}`).toBe(false);
      questionTexts.add(normalizedQuestion);
      expect(prompt.answers.length, `${prompt.id} should have >= 8 valid answers`).toBeGreaterThanOrEqual(8);

      const seenWords = new Set<string>();
      for (const ans of prompt.answers) {
        const key = ans.word
          .normalize('NFD')
          .replace(/[\u0300-\u036f]/g, '')
          .toLowerCase()
          .trim();
        expect(seenWords.has(key), `Duplicate canonical answer "${ans.word}" in ${prompt.id}`).toBe(false);
        seenWords.add(key);
        expect(ans.word.toLowerCase()).not.toContain('skip');
        expect(ans.word.toLowerCase()).not.toContain('dup');
      }
    }

    const ncr = getNoRepeatPromptById('ph-geo-01');
    expect(ncr).toBeDefined();
    expect(ncr!.prompt).toContain('Metro Manila');
    expect(ncr!.answers).toHaveLength(16);
    expect(ncr!.answers.some((a) => a.word === 'Manila' && a.rarity === 'COMMON')).toBe(true);
  });

  it.each([
    ['WORLD_GEOGRAPHY', 'East Timor', 'Timor-Leste'],
    ['WORLD_FOOD', 'samgyup', 'Samgyeopsal'],
    ['WORLD_POP_CULTURE', 'CLOY', 'Crash Landing on You'],
    ['WORLD_SPORTS_GAMING', 'OKC', 'Oklahoma City Thunder'],
  ] as const)('can play the %s pool with familiar aliases', (category, alias, canonicalWord) => {
    const prompts = getNoRepeatPromptsForCategory(category);
    const prompt = prompts.find((entry) => entry.answers.some((answer) => answer.word === canonicalWord));
    expect(prompt).toBeDefined();
    expect(validateNoRepeatAnswer(prompt!, alias)).toMatchObject({ valid: true, canonicalWord, matchType: 'ALIAS' });

    const used = new Set<string>();
    for (const expected of prompts) {
      expect(pickNextNoRepeatPrompt(category, used, () => 0)).toBe(expected);
    }
    expect(used.size).toBe(prompts.length);
  });

  it('validates exact matches, aliases, acronyms, consonant codes, shortened words, and fuzzy typos', () => {
    const ncr = getNoRepeatPromptById('ph-geo-01')!;
    const luzon = getNoRepeatPromptById('ph-geo-03')!;
    const visayas = getNoRepeatPromptById('ph-geo-04')!;
    const beaches = getNoRepeatPromptById('ph-geo-07')!;
    const landmarks = getNoRepeatPromptById('ph-geo-10')!;
    const ulam = getNoRepeatPromptById('ph-food-01')!;
    const heroes = getNoRepeatPromptById('ph-civ-02')!;
    const agencies = getNoRepeatPromptById('ph-civ-03')!;
    const univs = getNoRepeatPromptById('ph-spt-06')!;
    const dances = getNoRepeatPromptById('ph-civ-12')!;

    // Exact & alias
    expect(validateNoRepeatAnswer(ncr, 'Manila')).toMatchObject({
      valid: true,
      canonicalWord: 'Manila',
      matchType: 'EXACT',
    });
    expect(validateNoRepeatAnswer(ncr, 'qc')).toMatchObject({
      valid: true,
      canonicalWord: 'Quezon City',
      matchType: 'ALIAS',
    });
    expect(validateNoRepeatAnswer(univs, 'up')).toMatchObject({
      valid: true,
      canonicalWord: 'University of the Philippines',
    });
    expect(validateNoRepeatAnswer(univs, 'admu')).toMatchObject({
      valid: true,
      canonicalWord: 'Ateneo de Manila University',
    });
    expect(validateNoRepeatAnswer(agencies, 'dost')).toMatchObject({
      valid: true,
      canonicalWord: 'DOST',
    });

    // Auto-generated acronym without explicit alias
    const syntheticPrompt: NoRepeatPrompt = {
      id: 'test-acr',
      category: 'EVERYDAY',
      prompt: 'Test acronym resolution',
      answers: [
        { word: 'Department of Science and Technology', rarity: 'COMMON' },
        { word: 'Philippine Heart Center', rarity: 'MEDIUM' },
        { word: 'Boracay', rarity: 'COMMON' },
        { word: 'San Miguel Beermen', rarity: 'COMMON' },
        { word: 'Camarines Sur', rarity: 'MEDIUM' },
        { word: 'Apolinario Mabini', rarity: 'MEDIUM' },
        { word: 'Mount Pinatubo', rarity: 'COMMON' },
        { word: 'Cavite', rarity: 'COMMON' },
      ],
    };
    expect(validateNoRepeatAnswer(syntheticPrompt, 'dost')).toMatchObject({
      valid: true,
      canonicalWord: 'Department of Science and Technology',
      matchType: 'ACRONYM',
    });
    expect(validateNoRepeatAnswer(syntheticPrompt, 'phc')).toMatchObject({
      valid: true,
      canonicalWord: 'Philippine Heart Center',
      matchType: 'ACRONYM',
    });
    // Consonant-skeleton texting shorthand
    expect(validateNoRepeatAnswer(syntheticPrompt, 'brcy')).toMatchObject({
      valid: true,
      canonicalWord: 'Boracay',
      matchType: 'ACRONYM',
    });
    expect(validateNoRepeatAnswer(syntheticPrompt, 'cvt')).toMatchObject({
      valid: true,
      canonicalWord: 'Cavite',
      matchType: 'ACRONYM',
    });
    // Compound portmanteau & multi-word prefix without explicit alias
    expect(validateNoRepeatAnswer(syntheticPrompt, 'camsur')).toMatchObject({
      valid: true,
      canonicalWord: 'Camarines Sur',
      matchType: 'SHORTENED',
    });
    expect(validateNoRepeatAnswer(syntheticPrompt, 'cam sur')).toMatchObject({
      valid: true,
      canonicalWord: 'Camarines Sur',
      matchType: 'SHORTENED',
    });
    expect(validateNoRepeatAnswer(syntheticPrompt, 'sanmig')).toMatchObject({
      valid: true,
      canonicalWord: 'San Miguel Beermen',
      matchType: 'SHORTENED',
    });

    // Shortened words, prefixes, multi-word shorthand & distinctive tokens
    expect(validateNoRepeatAnswer(luzon, 'cam sur')).toMatchObject({
      valid: true,
      canonicalWord: 'Camarines Sur',
    });
    expect(validateNoRepeatAnswer(luzon, 'ilocos n')).toMatchObject({
      valid: true,
      canonicalWord: 'Ilocos Norte',
      matchType: 'SHORTENED',
    });
    expect(validateNoRepeatAnswer(visayas, 'neg occ')).toMatchObject({
      valid: true,
      canonicalWord: 'Negros Occidental',
    });
    expect(validateNoRepeatAnswer(landmarks, 'choc hills')).toMatchObject({
      valid: true,
      canonicalWord: 'Chocolate Hills',
      matchType: 'SHORTENED',
    });
    expect(validateNoRepeatAnswer(beaches, 'siar')).toMatchObject({
      valid: true,
      canonicalWord: 'Siargao',
      matchType: 'SHORTENED',
    });
    expect(validateNoRepeatAnswer(ncr, 'calooc')).toMatchObject({
      valid: true,
      canonicalWord: 'Caloocan',
      matchType: 'SHORTENED',
    });
    expect(validateNoRepeatAnswer(ulam, 'sini')).toMatchObject({
      valid: true,
      canonicalWord: 'Sinigang',
      matchType: 'SHORTENED',
    });
    expect(validateNoRepeatAnswer(dances, 'tinik')).toMatchObject({
      valid: true,
      canonicalWord: 'Tinikling',
      matchType: 'SHORTENED',
    });
    expect(validateNoRepeatAnswer(heroes, 'boni')).toMatchObject({
      valid: true,
      canonicalWord: 'Andres Bonifacio',
      matchType: 'SHORTENED',
    });

    // Fuzzy typo tolerance (including distinctive tokens)
    expect(validateNoRepeatAnswer(heroes, 'bonifaco')).toMatchObject({
      valid: true,
      canonicalWord: 'Andres Bonifacio',
      matchType: 'FUZZY',
    });
    expect(validateNoRepeatAnswer(syntheticPrompt, 'pinatbo')).toMatchObject({
      valid: true,
      canonicalWord: 'Mount Pinatubo',
      matchType: 'FUZZY',
    });

    // Rejects invalid, empty, and generic-only descriptors
    expect(validateNoRepeatAnswer(ncr, 'Banana')).toMatchObject({
      valid: false,
      reason: 'NOT_MATCHED',
    });
    expect(validateNoRepeatAnswer(ncr, 'city')).toMatchObject({
      valid: false,
      reason: 'NOT_MATCHED',
    });
    expect(validateNoRepeatAnswer(ncr, 'san')).toMatchObject({
      valid: false,
      reason: 'NOT_MATCHED',
    });
    expect(validateNoRepeatAnswer(univs, 'university')).toMatchObject({
      valid: false,
      reason: 'NOT_MATCHED',
    });
    expect(validateNoRepeatAnswer(agencies, 'depart')).toMatchObject({
      valid: false,
      reason: 'NOT_MATCHED',
    });
    expect(validateNoRepeatAnswer(ncr, '   ')).toMatchObject({
      valid: false,
      reason: 'EMPTY',
    });
  });

  it('starts timer at 20s and reduces by 1s per level down to a 5s floor', () => {
    expect(NOREPEAT_DEFAULT_SETTINGS.initialTimerSec).toBe(20);
    expect(NOREPEAT_PREP_COUNTDOWN_SEC).toBe(3);
    expect(getNoRepeatTimerForLevel(1)).toBe(20);
    expect(getNoRepeatTimerForLevel(2)).toBe(19);
    expect(getNoRepeatTimerForLevel(6)).toBe(15);
    expect(getNoRepeatTimerForLevel(16)).toBe(5);
    expect(getNoRepeatTimerForLevel(20)).toBe(5);
  });

  it('generates deterministic 10-level Daily runs for the same date key', () => {
    const runA = buildDailyNoRepeatRun('2026-12-10');
    const runB = buildDailyNoRepeatRun('2026-12-10');
    expect(runA).toHaveLength(NOREPEAT_DAILY_LEVELS);
    expect(runA.map((l) => l.prompt.id)).toEqual(runB.map((l) => l.prompt.id));
    expect(runA.map((l) => l.systemWord.word)).toEqual(runB.map((l) => l.systemWord.word));
    expect(runA.some(({ prompt }) => prompt.id.startsWith('world-'))).toBe(true);
    expect(runA.some(({ prompt }) => Number(prompt.id.split('-').at(-1)) >= 19)).toBe(true);

    const previousRun = buildDailyNoRepeatRun('2026-12-09');
    expect(previousRun.map(({ prompt, systemWord }) => [prompt.id, systemWord.word])).toEqual([
      ['ph-geo-04', 'Negros Occidental'],
      ['ph-nat-14', 'Kalapati'],
      ['world-pop-03', 'IDOL'],
      ['ph-pop-17', 'Ikaw'],
      ['ph-geo-06', 'CALABARZON'],
      ['world-geo-06', 'Trinidad and Tobago'],
      ['ph-pop-18', 'Pugad Baboy'],
      ['world-pop-05', 'Extraordinary Attorney Woo'],
      ['ph-spt-17', 'Uno'],
      ['ph-food-13', 'Atis'],
    ]);
    expect(previousRun[0].prompt.prompt).toBe('Name a province in the Visayas.');

    expect(buildDailyNoRepeatRun('2026-12-06').map(({ prompt, systemWord }) => [prompt.id, systemWord.word])).toEqual([
      ['ph-nat-12', 'Jellyfish'],
      ['ph-spt-13', 'InfiniVAN'],
      ['ph-spt-12', 'Temu'],
      ['ph-spt-07', 'San Beda University'],
      ['ph-food-11', 'KFC'],
      ['ph-civ-18', 'Forda Ferson'],
      ['ph-civ-10', 'Waling-Waling'],
      ['ph-food-17', 'Barcelo'],
      ['ph-spt-02', 'Pepsi'],
      ['ph-geo-10', 'Rizal Park'],
    ]);

    const weightedSample = pickWeightedSystemWord(getNoRepeatPromptById('ph-geo-01')!, () => 0.01);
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

  it('enforces a 3-second PREP read timer before unlocking typing and detects acronym collisions with System Word', () => {
    const roundResults: NoRepeatRoundResultPayload[] = [];
    const room = new NoRepeatGameRoom({
      mode: 'PRIVATE',
      hostUserId: 'p1',
      settings: { category: 'GEOGRAPHY', initialTimerSec: 20, minTimerSec: 5, startingLives: 3, maxLevels: 20 },
      phaseDurationsMs: { countdownMs: 0, prepMs: 3000, revealMs: 2000 },
      rng: () => 0, // deterministically picks ph-geo-01 and systemWord = Manila
      callbacks: {
        onRoundEnded: (payload) => roundResults.push(payload),
      },
    });

    room.addPlayer({ userId: 'p1', username: 'Alice', avatarId: 'a1', isReady: true });
    room.addPlayer({ userId: 'p2', username: 'Bob', avatarId: 'a2', isReady: true });
    room.addPlayer({ userId: 'p3', username: 'Cara', avatarId: 'a3', isReady: true });

    room.startMatch();
    expect(room.status).toBe('IN_PROGRESS');
    expect(room.getCurrentSystemWordForTest()).toBe('Manila');

    // Starts in 3s PREP read phase — prompt is visible, but typing is locked
    const prepSummary = room.getSummary();
    expect(prepSummary.roundState?.phase).toBe('PREP');
    expect(prepSummary.roundState?.prepDurationSec).toBe(3);
    expect(prepSummary.roundState?.promptText).toContain('Metro Manila');
    expect(prepSummary.roundState?.durationSec).toBe(20);

    const earlyRes = room.submitAnswer('p1', 'qc');
    expect(earlyRes.accepted).toBe(false);
    expect(room.players.get('p1')?.hasLockedAnswer).toBe(false);

    // Advance 3 seconds -> unlocks PROMPT typing phase with full 20s clock
    vi.advanceTimersByTime(3000);
    expect(room.getSummary().roundState?.phase).toBe('PROMPT');

    // Invalid answer should be rejected without locking player in
    const badRes = room.submitAnswer('p1', 'NotACityXYZ');
    expect(badRes.accepted).toBe(false);
    expect(room.players.get('p1')?.hasLockedAnswer).toBe(false);

    // p1 submits acronym "mnl" -> resolves to System Word "Manila" (MUST count as REPEATED!)
    // p2 submits "qc" and p3 submits "Quezon City" -> both dodge Manila (matching each other is SAFE!)
    expect(room.submitAnswer('p1', 'mnl')).toMatchObject({ accepted: true, matchedCanonical: 'Manila' });
    expect(room.submitAnswer('p2', 'qc')).toMatchObject({ accepted: true, matchedCanonical: 'Quezon City' });
    expect(room.submitAnswer('p3', 'Quezon City')).toMatchObject({ accepted: true, matchedCanonical: 'Quezon City' });

    // Early-reveals immediately once all 3 alive players lock in!
    expect(roundResults).toHaveLength(1);
    const res = roundResults[0];
    expect(res.systemWord).toBe('Manila');

    const o1 = res.outcomes.find((o) => o.userId === 'p1')!;
    const o2 = res.outcomes.find((o) => o.userId === 'p2')!;
    const o3 = res.outcomes.find((o) => o.userId === 'p3')!;

    expect(o1.status).toBe('REPEATED');
    expect(o1.lostLife).toBe(true);
    expect(o1.livesAfter).toBe(2);

    expect(o2.status).toBe('SAFE');
    expect(o2.lostLife).toBe(false);
    expect(o2.livesAfter).toBe(3);
    expect(o2.pointsAwarded).toBeGreaterThan(0);

    expect(o3.status).toBe('SAFE');
    expect(o3.lostLife).toBe(false);
    expect(o3.livesAfter).toBe(3);

    // Advance past reveal -> Level 2 enters PREP with reduced 19s clock
    vi.advanceTimersByTime(2000);
    expect(room.getSummary().roundState?.level).toBe(2);
    expect(room.getSummary().roundState?.phase).toBe('PREP');
    expect(room.getSummary().roundState?.durationSec).toBe(19);

    vi.advanceTimersByTime(3000);
    expect(room.getSummary().roundState?.phase).toBe('PROMPT');

    room.cleanup();
  });

  it('deducts 1 life on timeout, eliminates at 0 lives, declares Last One Standing, and resets cleanly on rematch', () => {
    let endedWinner: string | null = null;
    const room = new NoRepeatGameRoom({
      mode: 'PRIVATE',
      hostUserId: 'p1',
      settings: { category: 'GEOGRAPHY', initialTimerSec: 20, minTimerSec: 5, startingLives: 2, maxLevels: 20 },
      phaseDurationsMs: { countdownMs: 0, prepMs: 3000, revealMs: 1000 },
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

    // Level 1: 3s PREP + 20s PROMPT
    vi.advanceTimersByTime(3000);
    const prompt1 = room.getCurrentPromptForTest()!;
    const sys1 = room.getCurrentSystemWordForTest()!;
    const safe1 = prompt1.answers.find((a) => a.word !== sys1)!.word;
    expect(room.submitAnswer('p1', safe1).accepted).toBe(true);
    vi.advanceTimersByTime(20000); // p2 times out
    expect(room.players.get('p2')?.lives).toBe(1);

    // Advance past reveal -> Level 2: 3s PREP + 19s PROMPT
    vi.advanceTimersByTime(1000);
    vi.advanceTimersByTime(3000);
    const prompt2 = room.getCurrentPromptForTest()!;
    const sys2 = room.getCurrentSystemWordForTest()!;
    const safe2 = prompt2.answers.find((a) => a.word !== sys2)!.word;
    expect(room.submitAnswer('p1', safe2).accepted).toBe(true);
    vi.advanceTimersByTime(19000); // p2 times out again -> 0 lives -> eliminated!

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
