import {
  drawTriviaDeck,
  evaluateTriviaAnswer,
  normalizeTriviaText,
  TRIVIA_CATEGORIES,
  TRIVIA_QUESTION_BANK,
  TRIVIA_TOTAL_ROUNDS,
} from '@wordchain/shared';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { TriviaGameRoom } from '../TriviaGameRoom.js';

describe('TriviaLab Shared Bank, Fuzzy Matcher & Room Engine', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  describe('Curated Question Bank Integrity', () => {
    it('contains 1035 unique questions distributed evenly (15E/15M/15H) across all 23 categories', () => {
      expect(TRIVIA_QUESTION_BANK).toHaveLength(1035);
      expect(TRIVIA_CATEGORIES).toHaveLength(23);

      const seenIds = new Set<string>();
      const countsByCategory = new Map<string, number>();
      const diffCounts = new Map<string, { EASY: number; MEDIUM: number; HARD: number }>();

      for (const q of TRIVIA_QUESTION_BANK) {
        expect(seenIds.has(q.id)).toBe(false);
        seenIds.add(q.id);

        expect(q.themeClue.trim().length).toBeGreaterThanOrEqual(3);
        expect(q.prompt.trim().length).toBeGreaterThanOrEqual(10);
        expect(q.canonicalAnswer.trim().length).toBeGreaterThanOrEqual(1);
        expect(q.explanation.trim().length).toBeGreaterThanOrEqual(10);

        countsByCategory.set(q.category, (countsByCategory.get(q.category) || 0) + 1);
        const bucket = diffCounts.get(q.category) || { EASY: 0, MEDIUM: 0, HARD: 0 };
        bucket[q.difficulty] += 1;
        diffCounts.set(q.category, bucket);
      }

      for (const cat of TRIVIA_CATEGORIES) {
        expect(countsByCategory.get(cat.id)).toBe(45);
        expect(diffCounts.get(cat.id)).toEqual({ EASY: 15, MEDIUM: 15, HARD: 15 });
      }
    });

    it('draws balanced 10-question decks and avoids excluded question IDs', () => {
      const deck1 = drawTriviaDeck({ category: 'MIXED', difficulty: 'ALL', count: 10 });
      expect(deck1).toHaveLength(10);
      expect(new Set(deck1.map((q) => q.id)).size).toBe(10);

      const easyCount = deck1.filter((q) => q.difficulty === 'EASY').length;
      const medCount = deck1.filter((q) => q.difficulty === 'MEDIUM').length;
      const hardCount = deck1.filter((q) => q.difficulty === 'HARD').length;
      expect(easyCount).toBe(3);
      expect(medCount).toBe(4);
      expect(hardCount).toBe(3);

      const deck2 = drawTriviaDeck({
        category: 'MIXED',
        difficulty: 'ALL',
        count: 10,
        excludeIds: deck1.map((q) => q.id),
      });
      const overlap = deck2.filter((q) => deck1.some((d) => d.id === q.id));
      expect(overlap).toHaveLength(0);

      const pbbDeck = drawTriviaDeck({ category: 'PBB_2018_2026', difficulty: 'ALL', count: 10 });
      expect(pbbDeck).toHaveLength(10);
      expect(pbbDeck.every((q) => q.category === 'PBB_2018_2026')).toBe(true);

      const techDeck = drawTriviaDeck({ category: 'SCIENCE_TECH_AI', difficulty: 'ALL', count: 10 });
      expect(techDeck).toHaveLength(10);
      expect(techDeck.every((q) => q.category === 'SCIENCE_TECH_AI')).toBe(true);

      const gameDeck = drawTriviaDeck({ category: 'GAMING_ESPORTS_ANIME', difficulty: 'ALL', count: 10 });
      expect(gameDeck).toHaveLength(10);
      expect(gameDeck.every((q) => q.category === 'GAMING_ESPORTS_ANIME')).toBe(true);

      const newCats = [
        'MOVIES_KDRAMA_POP',
        'PH_SPORTS_BEYOND_PBA',
        'PH_POLITICS_ECON',
        'WORLD_HISTORY_MYTH_LIT',
        'CARS_AVIATION_ENG',
        'ANIMALS_NATURE',
        'HEALTH_MEDICINE',
        'WORLD_MUSIC',
        'RELIGION_CULTURE',
        'BUSINESS_FINANCE',
        'MCU',
      ] as const;
      for (const cat of newCats) {
        const d = drawTriviaDeck({ category: cat, difficulty: 'ALL', count: 10 });
        expect(d).toHaveLength(10);
        expect(d.every((q) => q.category === cat)).toBe(true);
      }
    });
  });

  describe('Fuzzy Answer Matcher', () => {
    it('normalizes English and Filipino articles, diacritics, punctuation, and small number words', () => {
      expect(normalizeTriviaText('  The   Upside-Down! ')).toBe('upside down');
      expect(normalizeTriviaText('Ang Bayanihan')).toBe('bayanihan');
      expect(normalizeTriviaText('Si Yamyam Gucong')).toBe('yamyam gucong');
      expect(normalizeTriviaText('Mga Katipunero')).toBe('katipunero');
      expect(normalizeTriviaText('José Rizal')).toBe('jose rizal');
      expect(normalizeTriviaText('It is five')).toBe('5');
    });

    it('accepts exact, alias, space-collapsed, Filipino article-stripped, and minor typo matches', () => {
      const bayanihanQ = {
        canonicalAnswer: 'Bayanihan',
        acceptedAnswers: ['Bayanihan spirit'],
      };
      expect(evaluateTriviaAnswer('bayanihan', bayanihanQ)).toMatchObject({ isCorrect: true, matchType: 'EXACT' });
      expect(evaluateTriviaAnswer('Ang Bayanihan', bayanihanQ)).toMatchObject({ isCorrect: true, matchType: 'EXACT' });
      expect(evaluateTriviaAnswer('bayanhan', bayanihanQ)).toMatchObject({ isCorrect: true, matchType: 'FUZZY' });

      const pbaQ = {
        canonicalAnswer: 'June Mar Fajardo',
        acceptedAnswers: ['Fajardo', 'The Kraken'],
      };
      expect(evaluateTriviaAnswer('Si June Mar Fajardo', pbaQ).isCorrect).toBe(true);
      expect(evaluateTriviaAnswer('The Kraken', pbaQ)).toMatchObject({ isCorrect: true, matchType: 'ALIAS' });

      const nbaQ = {
        canonicalAnswer: 'Shai Gilgeous-Alexander',
        acceptedAnswers: ['SGA', 'Shai'],
      };
      expect(evaluateTriviaAnswer('SGA', nbaQ)).toMatchObject({ isCorrect: true, matchType: 'ALIAS' });
      expect(evaluateTriviaAnswer('Shai Gilgeous Alexander', nbaQ).isCorrect).toBe(true);

      const brandQ = {
        canonicalAnswer: 'Jollibee',
        acceptedAnswers: ['JFC'],
      };
      expect(evaluateTriviaAnswer('Jolibee', brandQ)).toMatchObject({ isCorrect: true, matchType: 'FUZZY' });

      const animeQ = {
        canonicalAnswer: 'Yu Yu Hakusho',
        acceptedAnswers: ['Yuyu Hakusho', 'Ghost Fighter'],
      };
      expect(evaluateTriviaAnswer('Ghost Fighter', animeQ)).toMatchObject({ isCorrect: true, matchType: 'ALIAS' });

      const mlbbQ = {
        canonicalAnswer: 'Aurora Gaming PH',
        acceptedAnswers: ['Aurora PH', 'Aurora Gaming', 'Aurora'],
      };
      expect(evaluateTriviaAnswer('Aurora PH', mlbbQ)).toMatchObject({ isCorrect: true, matchType: 'ALIAS' });

      const satQ = {
        canonicalAnswer: 'Diwata-1',
        acceptedAnswers: ['Diwata 1', 'PHL-Microsat-1', 'Diwata'],
      };
      expect(evaluateTriviaAnswer('Diwata 1', satQ).isCorrect).toBe(true);

      const yuloQ = { canonicalAnswer: 'Carlos Yulo', acceptedAnswers: ['Caloy Yulo', 'Yulo'] };
      expect(evaluateTriviaAnswer('Caloy Yulo', yuloQ)).toMatchObject({ isCorrect: true, matchType: 'ALIAS' });

      const cloyQ = { canonicalAnswer: 'Crash Landing on You', acceptedAnswers: ['CLOY'] };
      expect(evaluateTriviaAnswer('CLOY', cloyQ)).toMatchObject({ isCorrect: true, matchType: 'ALIAS' });

      const bspQ = { canonicalAnswer: 'Bangko Sentral ng Pilipinas', acceptedAnswers: ['BSP'] };
      expect(evaluateTriviaAnswer('BSP', bspQ)).toMatchObject({ isCorrect: true, matchType: 'ALIAS' });

      const cclexQ = { canonicalAnswer: 'CCLEX', acceptedAnswers: ['Cebu-Cordova Link Expressway'] };
      expect(evaluateTriviaAnswer('cclex', cclexQ)).toMatchObject({ isCorrect: true, matchType: 'EXACT' });

      const tarsierQ = { canonicalAnswer: 'Philippine Tarsier', acceptedAnswers: ['Tarsier', 'Mawmag'] };
      expect(evaluateTriviaAnswer('Tarsier', tarsierQ)).toMatchObject({ isCorrect: true, matchType: 'ALIAS' });

      const vitDQ = { canonicalAnswer: 'Vitamin D', acceptedAnswers: ['Calciferol'] };
      expect(evaluateTriviaAnswer('vitamin d', vitDQ)).toMatchObject({ isCorrect: true, matchType: 'EXACT' });

      const freddieQ = { canonicalAnswer: 'Freddie Mercury', acceptedAnswers: ['Mercury', 'Farrokh Bulsara'] };
      expect(evaluateTriviaAnswer('Farrokh Bulsara', freddieQ)).toMatchObject({ isCorrect: true, matchType: 'ALIAS' });

      const simbangQ = { canonicalAnswer: 'Simbang Gabi', acceptedAnswers: ['Misa de Gallo'] };
      expect(evaluateTriviaAnswer('Misa de Gallo', simbangQ)).toMatchObject({ isCorrect: true, matchType: 'ALIAS' });

      const compoundQ = { canonicalAnswer: 'Compound Interest', acceptedAnswers: ['Compounding'] };
      expect(evaluateTriviaAnswer('Compounding', compoundQ)).toMatchObject({ isCorrect: true, matchType: 'ALIAS' });

      const mcuQ = { canonicalAnswer: 'TVA', acceptedAnswers: ['Time Variance Authority'] };
      expect(evaluateTriviaAnswer('Time Variance Authority', mcuQ)).toMatchObject({ isCorrect: true, matchType: 'ALIAS' });
      const mcuHeroQ = { canonicalAnswer: 'T’Challa', acceptedAnswers: ['TChalla', 'T Challa', 'Black Panther'] };
      expect(evaluateTriviaAnswer('Black Panther', mcuHeroQ)).toMatchObject({ isCorrect: true, matchType: 'ALIAS' });

      const multiWord = {
        canonicalAnswer: 'The Upside Down',
        acceptedAnswers: [],
      };
      expect(evaluateTriviaAnswer('the upsidedown', multiWord).isCorrect).toBe(true);
      expect(evaluateTriviaAnswer('upside down', multiWord).isCorrect).toBe(true);
    });

    it('strictly rejects wrong years, short non-matches, and empty strings', () => {
      const yearQ = { canonicalAnswer: '1969', acceptedAnswers: [] };
      expect(evaluateTriviaAnswer('1969', yearQ).isCorrect).toBe(true);
      expect(evaluateTriviaAnswer('1968', yearQ).isCorrect).toBe(false);
      expect(evaluateTriviaAnswer('1970', yearQ).isCorrect).toBe(false);

      const shortQ = { canonicalAnswer: 'Neo', acceptedAnswers: [] };
      expect(evaluateTriviaAnswer('Neo', shortQ).isCorrect).toBe(true);
      expect(evaluateTriviaAnswer('Leo', shortQ).isCorrect).toBe(false);

      expect(evaluateTriviaAnswer('   ', yearQ).isCorrect).toBe(false);
    });
  });

  describe('TriviaGameRoom Authoritative Lifecycle', () => {
    it('enforces unique 1-10 wagers, masks secret state, auto-assigns lowest chip on timeout, and finishes 10 rounds', () => {
      vi.useFakeTimers();

      let endedPayload: any = null;
      const room = new TriviaGameRoom({
        mode: 'PRIVATE',
        hostUserId: 'p1',
        settings: { category: 'PH_GENERAL_TERMS', difficulty: 'ALL', wagerSec: 10, answerSec: 20 },
        resultDelayMs: 500,
        callbacks: {
          onMatchEnded: (payload) => {
            endedPayload = payload;
          },
        },
      });

      room.addPlayer({ userId: 'p1', username: 'Alice', avatarId: 'a1', tier: 'NURSERY', division: 3, isReady: true });
      room.addPlayer({ userId: 'p2', username: 'Bob', avatarId: 'a2', tier: 'NURSERY', division: 3, isReady: true });
      room.startMatch();

      expect(room.status).toBe('IN_PROGRESS');
      expect(room.phase).toBe('WAGERING');
      expect(room.roundNumber).toBe(1);

      // During WAGERING, prompt must remain sealed
      const s1Wager = room.getSummaryForUser('p1');
      expect(s1Wager.roundState?.prompt).toBeUndefined();
      expect(s1Wager.roundState?.themeClue).toBeTruthy();

      // Player 1 locks wager 10; Player 2 must NOT see Player 1's wager
      expect(room.submitWager('p1', 10)).toEqual({ accepted: true });
      expect(room.getSummaryForUser('p1').myWager).toBe(10);
      expect(room.getSummaryForUser('p2').myWager).toBeUndefined();
      expect(room.getSummaryForUser('p2').players.find((p) => p.userId === 'p1')?.currentWager).toBeUndefined();

      // Player 2 misses the wager clock -> auto-assigned lowest remaining chip (1)
      vi.advanceTimersByTime(11000);
      expect(room.phase).toBe('ANSWERING');
      expect(room.getSummaryForUser('p2').myWager).toBe(1);
      expect(room.getSummaryForUser('p1').roundState?.prompt).toBeTruthy();

      // Grab current canonical answer from internal deck to simulate accurate round 1 answer
      const currentQ = (room as any).currentQuestion;
      expect(room.submitAnswer('p1', currentQ.canonicalAnswer)).toEqual({ accepted: true });
      expect(room.skipAnswer('p2')).toEqual({ accepted: true });

      // All players answered -> immediate ROUND_RESULT
      expect(room.phase).toBe('ROUND_RESULT');
      const revealP1 = room.getSummaryForUser('p1');
      expect(revealP1.lastRoundResult?.canonicalAnswer).toBe(currentQ.canonicalAnswer);
      expect(revealP1.players.find((p) => p.userId === 'p1')?.score).toBe(10);
      expect(revealP1.players.find((p) => p.userId === 'p2')?.score).toBe(0);

      // Advance to Round 2
      vi.advanceTimersByTime(600);
      expect(room.roundNumber).toBe(2);
      expect(room.phase).toBe('WAGERING');

      // Duplicate wager (10 already spent by p1) must be rejected
      expect(room.submitWager('p1', 10)).toEqual({ accepted: false, reason: 'WAGER_ALREADY_USED' });

      // Play through remaining rounds 2..10
      const p1Chips = [9, 8, 7, 6, 5, 4, 3, 2, 1];
      const p2Chips = [2, 3, 4, 5, 6, 7, 8, 9, 10];
      for (let i = 0; i < 9; i++) {
        expect(room.submitWager('p1', p1Chips[i]).accepted).toBe(true);
        expect(room.submitWager('p2', p2Chips[i]).accepted).toBe(true);
        expect(room.phase).toBe('ANSWERING');

        const q = (room as any).currentQuestion;
        expect(room.submitAnswer('p1', q.canonicalAnswer).accepted).toBe(true);
        expect(room.submitAnswer('p2', 'wrong answer xyz').accepted).toBe(true);
        expect(room.phase).toBe('ROUND_RESULT');

        vi.advanceTimersByTime(600);
      }

      // Match must now be FINISHED with perfect 55 score for p1
      expect(room.status).toBe('FINISHED');
      expect(room.roundNumber).toBe(TRIVIA_TOTAL_ROUNDS);
      expect(endedPayload).toBeTruthy();
      expect(endedPayload.winnerId).toBe('p1');
      expect(endedPayload.standings[0].score).toBe(55);
      expect(endedPayload.standings[1].score).toBe(0);

      // Rematch resets scores and draws fresh non-repeating questions
      const firstMatchIds = new Set<string>((room as any).deck.map((q: any) => q.id));
      expect(room.resetToLobby()).toBe(true);
      expect(room.status).toBe('WAITING');
      room.setPlayerReady('p2', true);
      room.startMatch();
      const secondMatchIds: string[] = (room as any).deck.map((q: any) => q.id);
      expect(secondMatchIds.every((id) => !firstMatchIds.has(id))).toBe(true);

      room.cleanup();
    });
  });
});
