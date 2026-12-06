import {
  NoRepeatAnswerOption,
  NoRepeatAnswerValidationResult,
  NoRepeatPrompt,
  NoRepeatRarity,
} from '../types/norepeat.types.js';
import { levenshteinDistance } from '../trivia/TriviaAnswerMatcher.js';

/**
 * Normalizes a word or phrase for fair matching in "Do Not Repeat The Same Word As Mine":
 * - Folds diacritics/accents (e.g. "Santo Niño" -> "santo nino")
 * - Lowercases, strips punctuation and leading articles ("the", "a", "an")
 */
export function normalizeNoRepeatText(raw: string): string {
  if (!raw || typeof raw !== 'string') return '';

  let s = raw
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();

  s = s
    .replace(/&/g, ' and ')
    .replace(/['’`.]/g, '')
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  s = s.replace(/^(the|a|an)\s+/i, '').trim();
  return s;
}

function getAllowedEditDistance(normalizedCandidate: string): number {
  const compactLen = normalizedCandidate.replace(/\s+/g, '').length;
  if (compactLen <= 3) return 0;
  if (compactLen <= 6) return 1;
  return 2;
}

/**
 * Validates a user's answer against a prompt's curated valid answer pool
 * with exact, alias, and Levenshtein fuzzy typo tolerance.
 */
export function validateNoRepeatAnswer(
  prompt: NoRepeatPrompt,
  rawInput: string
): NoRepeatAnswerValidationResult {
  const normalizedInput = normalizeNoRepeatText(rawInput);
  if (!normalizedInput) {
    return { valid: false, reason: 'EMPTY' };
  }

  const compactInput = normalizedInput.replace(/\s+/g, '');

  // Pass 1: Exact canonical match
  for (const option of prompt.answers) {
    const normWord = normalizeNoRepeatText(option.word);
    if (normWord === normalizedInput || normWord.replace(/\s+/g, '') === compactInput) {
      return {
        valid: true,
        canonicalWord: option.word,
        rarity: option.rarity,
        matchType: 'EXACT',
      };
    }
  }

  // Pass 2: Exact alias match
  for (const option of prompt.answers) {
    if (!option.aliases?.length) continue;
    for (const alias of option.aliases) {
      const normAlias = normalizeNoRepeatText(alias);
      if (normAlias === normalizedInput || normAlias.replace(/\s+/g, '') === compactInput) {
        return {
          valid: true,
          canonicalWord: option.word,
          rarity: option.rarity,
          matchType: 'ALIAS',
        };
      }
    }
  }

  // Pass 3: Fuzzy typo tolerance (pick closest match within edit threshold)
  let bestOption: NoRepeatAnswerOption | null = null;
  let bestDistance = Number.POSITIVE_INFINITY;

  for (const option of prompt.answers) {
    const candidates = [option.word, ...(option.aliases || [])];
    for (const cand of candidates) {
      const normCand = normalizeNoRepeatText(cand);
      if (!normCand) continue;

      const maxDist = getAllowedEditDistance(normCand);
      if (maxDist === 0) continue;

      const dist = Math.min(
        levenshteinDistance(normalizedInput, normCand),
        levenshteinDistance(compactInput, normCand.replace(/\s+/g, ''))
      );

      if (dist <= maxDist && dist < bestDistance) {
        bestDistance = dist;
        bestOption = option;
      }
    }
  }

  if (bestOption) {
    return {
      valid: true,
      canonicalWord: bestOption.word,
      rarity: bestOption.rarity,
      matchType: 'FUZZY',
    };
  }

  return { valid: false, reason: 'NOT_MATCHED' };
}

/**
 * Returns the countdown duration in seconds for a given level (reading time included).
 * Default curve: Level 1 = 15s, -1s per level, floored at 5s (Level 11+).
 */
export function getNoRepeatTimerForLevel(
  level: number,
  initialTimerSec = 15,
  minTimerSec = 5
): number {
  const safeLevel = Math.max(1, Math.floor(level));
  const safeInitial = Math.max(8, Math.min(30, Math.floor(initialTimerSec)));
  const safeMin = Math.max(3, Math.min(safeInitial, Math.floor(minTimerSec)));
  return Math.max(safeMin, safeInitial - (safeLevel - 1));
}

const SYSTEM_RARITY_WEIGHTS: Record<NoRepeatRarity, number> = {
  COMMON: 6.0,
  MEDIUM: 2.4,
  RARE: 0.65,
};

/**
 * Picks 1 secret System Word weighted toward popular/top-of-mind answers
 * so players experience a real psychological dodge game.
 */
export function pickWeightedSystemWord(
  prompt: NoRepeatPrompt,
  rng: () => number = Math.random
): NoRepeatAnswerOption {
  const options = prompt.answers;
  if (!options.length) {
    throw new Error(`NoRepeat prompt ${prompt.id} has no answers`);
  }

  const totalWeight = options.reduce(
    (sum, opt) => sum + (SYSTEM_RARITY_WEIGHTS[opt.rarity] ?? 1),
    0
  );

  let roll = rng() * totalWeight;
  for (const opt of options) {
    roll -= SYSTEM_RARITY_WEIGHTS[opt.rarity] ?? 1;
    if (roll <= 0) {
      return opt;
    }
  }

  return options[0];
}

const PLAYER_RARITY_BONUS: Record<NoRepeatRarity, number> = {
  COMMON: 0,
  MEDIUM: 25,
  RARE: 50,
};

/**
 * Computes score awarded for dodging the System Word on a level.
 */
export function computeNoRepeatLevelScore(params: {
  level: number;
  remainingSec: number;
  durationSec: number;
  streak: number;
  rarity: NoRepeatRarity;
}): number {
  const base = 100 + Math.min(100, (Math.max(1, params.level) - 1) * 10);
  const ratio =
    params.durationSec > 0
      ? Math.max(0, Math.min(1, params.remainingSec / params.durationSec))
      : 0;
  const speedBonus = Math.round(ratio * 50);
  const rarityBonus = PLAYER_RARITY_BONUS[params.rarity] ?? 0;
  const streakBonus = Math.min(60, Math.max(0, params.streak - 1) * 12);
  return base + speedBonus + rarityBonus + streakBonus;
}

/**
 * Deterministic seeded PRNG (Mulberry32) for Daily 10-Level Seeded Challenge.
 */
export function createSeededRng(seedString: string): () => number {
  let hash = 2166136261;
  for (let i = 0; i < seedString.length; i++) {
    hash ^= seedString.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  let state = hash >>> 0;
  return () => {
    state |= 0;
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function getNoRepeatDailyDateKey(now: Date = new Date()): string {
  const y = now.getUTCFullYear();
  const m = String(now.getUTCMonth() + 1).padStart(2, '0');
  const d = String(now.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getNoRepeatDailyPuzzleNumber(dateKey: string = getNoRepeatDailyDateKey()): number {
  const epochMs = Date.UTC(2026, 0, 1);
  const parts = dateKey.split('-').map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) return 1;
  const targetMs = Date.UTC(parts[0], parts[1] - 1, parts[2]);
  return Math.max(1, Math.floor((targetMs - epochMs) / 86_400_000) + 1);
}
