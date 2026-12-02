import {
  LYRICS_DAILY_QUESTIONS,
  LyricsCategoryId,
  LyricsCategoryMeta,
  LyricsConcreteCategoryId,
  LyricsDifficultyFilter,
  LyricsPreparedChoiceSet,
  LyricsQuestion,
} from '../types/lyrics.types.js';
import { GENZ_ROCK_BALLADS_BANK } from './banks/genZRockBalladsBank.js';
import { LEGENDS_80S_90S_BANK } from './banks/legends80s90sBank.js';
import { OPM_BANK } from './banks/opmBank.js';
import { VEVO_POP_BANK } from './banks/vevoPopBank.js';

export const LYRICS_CATEGORIES: LyricsCategoryMeta[] = [
  {
    id: 'OPM_2000_2026',
    label: 'OPM 2000–2026',
    shortLabel: 'OPM',
    description: 'Parokya, Ben&Ben, BINI, SB19, Cup of Joe, Dionela & Pinoy hits.',
    gradientClass: 'from-rose-500 via-red-500 to-orange-500',
    iconKey: 'mic',
  },
  {
    id: 'LEGENDS_AS_QUEEN_KR',
    label: 'Air Supply, Queen & Kenny',
    shortLabel: 'Legends',
    description: 'Iconic hits from Air Supply, Queen & Kenny Rogers.',
    gradientClass: 'from-amber-400 via-yellow-500 to-orange-500',
    iconKey: 'crown',
  },
  {
    id: 'CLASSICS_80S',
    label: '80s Classics',
    shortLabel: '80s Hits',
    description: 'Michael Jackson, Whitney, Bon Jovi, Journey, Toto & synth legends.',
    gradientClass: 'from-orange-500 via-amber-500 to-yellow-500',
    iconKey: 'disc',
  },
  {
    id: 'CLASSICS_90S',
    label: '90s Classics',
    shortLabel: '90s Hits',
    description: 'Celine Dion, Backstreet Boys, Nirvana, Oasis, Mariah & Westlife.',
    gradientClass: 'from-amber-600 via-orange-500 to-rose-500',
    iconKey: 'radio',
  },
  {
    id: 'VEVO_2000S_2010S',
    label: 'Vevo & 2000s–2010s',
    shortLabel: 'Vevo Pop',
    description: 'Billion-view Adele, Bruno Mars, Ed Sheeran, Taylor, Katy & Coldplay.',
    gradientClass: 'from-blue-500 via-indigo-500 to-cyan-500',
    iconKey: 'headphones',
  },
  {
    id: 'GEN_Z_2020S',
    label: '2020s & This Generation',
    shortLabel: '2020s Hits',
    description: 'The Weeknd, Sabrina, Billie, Olivia, ROSÉ & Bruno Mars smashes.',
    gradientClass: 'from-emerald-500 via-teal-500 to-cyan-500',
    iconKey: 'trending',
  },
  {
    id: 'HUGOT_LOVE_SONGS',
    label: 'Hugot & Love Ballads',
    shortLabel: 'Love Songs',
    description: 'Videoke heartbreakers & timeless Pinoy and international ballads.',
    gradientClass: 'from-pink-500 via-fuchsia-500 to-rose-500',
    iconKey: 'heart',
  },
  {
    id: 'ROCK_BANDS',
    label: 'Rock & Bands',
    shortLabel: 'Rock',
    description: 'Eagles, Linkin Park, Green Day, Eraserheads, Rivermaya & Callalily.',
    gradientClass: 'from-slate-600 via-indigo-600 to-violet-600',
    iconKey: 'zap',
  },
];

export const LYRICS_QUESTION_BANK: LyricsQuestion[] = [
  ...OPM_BANK,
  ...LEGENDS_80S_90S_BANK,
  ...VEVO_POP_BANK,
  ...GENZ_ROCK_BALLADS_BANK,
];

export function getLyricsCategoryMeta(id: LyricsConcreteCategoryId): LyricsCategoryMeta | undefined {
  return LYRICS_CATEGORIES.find((c) => c.id === id);
}

export function getLyricsCategoryLabel(category: LyricsCategoryId): string {
  if (category === 'ALL_RANDOM') return 'All Random';
  return getLyricsCategoryMeta(category)?.label ?? category;
}

/**
 * Simple deterministic Mulberry32 PRNG for reproducible Daily Challenge & choice ordering.
 */
function hashStringToSeed(str: string): number {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffleWithRng<T>(items: T[], rng: () => number): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

/**
 * Shuffles a question's 4 choices (1 correct + 3 distractors) into A/B/C/D slots.
 */
export function buildLyricsChoices(question: LyricsQuestion, seedStr?: string): LyricsPreparedChoiceSet {
  const rng = seedStr ? mulberry32(hashStringToSeed(`${question.id}:${seedStr}`)) : Math.random;
  const tagged = [
    { text: question.correctAnswer, isCorrect: true },
    { text: question.distractors[0], isCorrect: false },
    { text: question.distractors[1], isCorrect: false },
    { text: question.distractors[2], isCorrect: false },
  ];
  const shuffled = shuffleWithRng(tagged, rng);
  const correctIndex = shuffled.findIndex((x) => x.isCorrect);
  return {
    choices: [shuffled[0].text, shuffled[1].text, shuffled[2].text, shuffled[3].text],
    correctIndex,
  };
}

export interface DrawLyricsDeckOptions {
  category: LyricsCategoryId;
  difficulty: LyricsDifficultyFilter;
  count: number;
  excludeIds?: string[];
  escalateDifficulty?: boolean;
  seed?: string;
}

/**
 * Draws a non-repeating deck of lyric questions filtered by category & difficulty.
 * When `escalateDifficulty` is true (Survival Mode), orders Easy -> Normal -> Hard.
 */
export function drawLyricsDeck(options: DrawLyricsDeckOptions): LyricsQuestion[] {
  const rng = options.seed ? mulberry32(hashStringToSeed(options.seed)) : Math.random;
  const excludeSet = new Set(options.excludeIds ?? []);

  const byCategory =
    options.category === 'ALL_RANDOM'
      ? LYRICS_QUESTION_BANK
      : LYRICS_QUESTION_BANK.filter((q) => q.category === options.category);

  const byDifficulty =
    options.difficulty === 'ALL'
      ? byCategory
      : byCategory.filter((q) => q.difficulty === options.difficulty);

  let pool = byDifficulty.filter((q) => !excludeSet.has(q.id));
  if (pool.length < options.count) {
    // Fallback: include previously seen questions from same filter, then wider category if needed
    pool = [...pool, ...shuffleWithRng(byDifficulty.filter((q) => excludeSet.has(q.id)), rng)];
  }
  if (pool.length < options.count && options.difficulty !== 'ALL') {
    const rest = byCategory.filter((q) => !pool.some((p) => p.id === q.id));
    pool = [...pool, ...shuffleWithRng(rest, rng)];
  }
  if (pool.length < options.count) {
    const rest = LYRICS_QUESTION_BANK.filter((q) => !pool.some((p) => p.id === q.id));
    pool = [...pool, ...shuffleWithRng(rest, rng)];
  }

  if (options.escalateDifficulty) {
    const easy = shuffleWithRng(pool.filter((q) => q.difficulty === 'EASY'), rng);
    const normal = shuffleWithRng(pool.filter((q) => q.difficulty === 'NORMAL'), rng);
    const hard = shuffleWithRng(pool.filter((q) => q.difficulty === 'HARD'), rng);
    return [...easy, ...normal, ...hard].slice(0, options.count);
  }

  if (options.difficulty === 'ALL' && options.count >= 10) {
    const easyTarget = Math.round(options.count * 0.35);
    const hardTarget = Math.round(options.count * 0.25);
    const normalTarget = Math.max(0, options.count - easyTarget - hardTarget);

    const easy = shuffleWithRng(pool.filter((q) => q.difficulty === 'EASY'), rng).slice(0, easyTarget);
    const normal = shuffleWithRng(pool.filter((q) => q.difficulty === 'NORMAL'), rng).slice(0, normalTarget);
    const hard = shuffleWithRng(pool.filter((q) => q.difficulty === 'HARD'), rng).slice(0, hardTarget);

    const picked = [...easy, ...normal, ...hard];
    if (picked.length < options.count) {
      const remaining = shuffleWithRng(
        pool.filter((q) => !picked.some((p) => p.id === q.id)),
        rng
      );
      picked.push(...remaining.slice(0, options.count - picked.length));
    }
    return shuffleWithRng(picked, rng).slice(0, options.count);
  }

  return shuffleWithRng(pool, rng).slice(0, options.count);
}

/**
 * Returns the exact deterministic 10-song Daily Challenge deck for a given YYYY-MM-DD date key.
 */
export function getDailyLyricsDeck(dateKey: string): LyricsQuestion[] {
  return drawLyricsDeck({
    category: 'ALL_RANDOM',
    difficulty: 'ALL',
    count: LYRICS_DAILY_QUESTIONS,
    seed: `DJB-LYRICS-DAILY-${dateKey}`,
  });
}
