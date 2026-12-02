import {
  TriviaCategoryId,
  TriviaCategoryMeta,
  TriviaConcreteCategoryId,
  TriviaDifficultyFilter,
  TriviaQuestion,
} from '../types/trivia.types.js';
import { CULTURE_BANK } from './banks/cultureBank.js';
import { EXECUTIVE_AND_SPORTS_BANK } from './banks/executiveSportsBank.js';
import { HUMANITIES_BANK } from './banks/humanitiesBank.js';
import { STEM_AND_GENERAL_BANK } from './banks/stemBank.js';

export const TRIVIA_CATEGORIES: TriviaCategoryMeta[] = [
  {
    id: 'GENERAL_KNOWLEDGE',
    label: 'General Knowledge',
    shortCode: 'GEN',
    description: 'Essential cross-domain facts, benchmarks, and world trivia.',
    accent: 'violet',
  },
  {
    id: 'BUSINESS_ECONOMICS',
    label: 'Business & Economics',
    shortCode: 'BIZ',
    description: 'Markets, strategy, macroeconomics, and executive fundamentals.',
    accent: 'amber',
  },
  {
    id: 'SCIENCE_NATURE',
    label: 'Science & Nature',
    shortCode: 'SCI',
    description: 'Physics, biology, chemistry, astronomy, and Earth systems.',
    accent: 'emerald',
  },
  {
    id: 'TECH_INNOVATION',
    label: 'Tech & Innovation',
    shortCode: 'TECH',
    description: 'Computing pioneers, software architecture, AI, and cryptography.',
    accent: 'cyan',
  },
  {
    id: 'HISTORY_CIVILIZATIONS',
    label: 'World History',
    shortCode: 'HIS',
    description: 'Empires, revolutions, treaties, and turning points of humanity.',
    accent: 'orange',
  },
  {
    id: 'GEOGRAPHY_WORLD',
    label: 'World Geography',
    shortCode: 'GEO',
    description: 'Capitals, borders, peaks, rivers, and planetary extremes.',
    accent: 'teal',
  },
  {
    id: 'MOVIES_CINEMA',
    label: 'Movies & Cinema',
    shortCode: 'FILM',
    description: 'Oscar winners, directors, iconic scenes, and world cinema.',
    accent: 'rose',
  },
  {
    id: 'MUSIC_ARTS',
    label: 'Music & Arts',
    shortCode: 'ART',
    description: 'Masterpieces, composers, movements, and landmark albums.',
    accent: 'fuchsia',
  },
  {
    id: 'SPORTS_ATHLETICS',
    label: 'Sports & Athletics',
    shortCode: 'SPT',
    description: 'World records, championships, icons, and Olympic glory.',
    accent: 'sky',
  },
  {
    id: 'GAMING_ESPORTS',
    label: 'Gaming & Esports',
    shortCode: 'GAME',
    description: 'Classic franchises, esports dynasties, and industry legends.',
    accent: 'indigo',
  },
  {
    id: 'MYTHOLOGY_FOLKLORE',
    label: 'Mythology & Folklore',
    shortCode: 'MYTH',
    description: 'Olympian gods, Norse legends, world folklore, and epics.',
    accent: 'purple',
  },
  {
    id: 'LITERATURE_LANGUAGE',
    label: 'Literature & Language',
    shortCode: 'LIT',
    description: 'Classic novels, authors, poetry, and linguistic craft.',
    accent: 'lime',
  },
];

export const TRIVIA_CATEGORY_MAP: Record<TriviaConcreteCategoryId, TriviaCategoryMeta> =
  TRIVIA_CATEGORIES.reduce((acc, meta) => {
    acc[meta.id] = meta;
    return acc;
  }, {} as Record<TriviaConcreteCategoryId, TriviaCategoryMeta>);

export const TRIVIA_QUESTION_BANK: TriviaQuestion[] = [
  ...STEM_AND_GENERAL_BANK,
  ...HUMANITIES_BANK,
  ...CULTURE_BANK,
  ...EXECUTIVE_AND_SPORTS_BANK,
];

export function getTriviaCategoryLabel(category: TriviaCategoryId): string {
  if (category === 'MIXED') return 'Executive Mix (All 12)';
  return TRIVIA_CATEGORY_MAP[category]?.label || category;
}

function shuffleInPlace<T>(arr: T[]): T[] {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export interface DrawTriviaDeckOptions {
  category?: TriviaCategoryId;
  difficulty?: TriviaDifficultyFilter;
  count?: number;
  excludeIds?: Set<string> | string[];
}

/**
 * Draws a balanced, non-repeating deck of TriviaQuestions.
 * When difficulty is 'ALL' and count is 10, targets 3 EASY + 4 MEDIUM + 3 HARD
 * shuffled in play order so wagering remains suspenseful from Q1 through Q10.
 */
export function drawTriviaDeck(options: DrawTriviaDeckOptions = {}): TriviaQuestion[] {
  const category = options.category || 'MIXED';
  const difficulty = options.difficulty || 'ALL';
  const count = Math.max(1, options.count ?? 10);
  const excludeSet =
    options.excludeIds instanceof Set
      ? options.excludeIds
      : new Set(options.excludeIds || []);

  const byCategory =
    category === 'MIXED'
      ? TRIVIA_QUESTION_BANK
      : TRIVIA_QUESTION_BANK.filter((q) => q.category === category);

  const byDifficulty =
    difficulty === 'ALL'
      ? byCategory
      : byCategory.filter((q) => q.difficulty === difficulty);

  // Prefer fresh (unseen) questions; fall back to full filtered pool if exhausted
  const freshPool = byDifficulty.filter((q) => !excludeSet.has(q.id));
  const primaryPool = freshPool.length >= count ? freshPool : byDifficulty;

  // If still fewer than count (e.g. strict single category + single difficulty has 8-10 items),
  // top up from same category any difficulty, then global bank.
  const fallbackPool =
    primaryPool.length >= count
      ? primaryPool
      : [
          ...primaryPool,
          ...byCategory.filter((q) => !primaryPool.some((p) => p.id === q.id)),
          ...TRIVIA_QUESTION_BANK.filter(
            (q) =>
              !primaryPool.some((p) => p.id === q.id) &&
              !byCategory.some((c) => c.id === q.id)
          ),
        ];

  if (difficulty === 'ALL' && count === 10) {
    const easy = shuffleInPlace(primaryPool.filter((q) => q.difficulty === 'EASY'));
    const medium = shuffleInPlace(primaryPool.filter((q) => q.difficulty === 'MEDIUM'));
    const hard = shuffleInPlace(primaryPool.filter((q) => q.difficulty === 'HARD'));

    const chosen: TriviaQuestion[] = [];
    const pickFrom = (source: TriviaQuestion[], target: number) => {
      for (const q of source) {
        if (chosen.length >= count || target <= 0) break;
        if (!chosen.some((c) => c.id === q.id)) {
          chosen.push(q);
          target--;
        }
      }
    };

    pickFrom(easy, 3);
    pickFrom(medium, 4);
    pickFrom(hard, 3);

    if (chosen.length < count) {
      const remaining = shuffleInPlace(
        fallbackPool.filter((q) => !chosen.some((c) => c.id === q.id))
      );
      for (const q of remaining) {
        if (chosen.length >= count) break;
        chosen.push(q);
      }
    }

    return shuffleInPlace(chosen);
  }

  return shuffleInPlace([...fallbackPool]).slice(0, count);
}
