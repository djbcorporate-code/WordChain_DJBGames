import {
  TriviaCategoryId,
  TriviaCategoryMeta,
  TriviaConcreteCategoryId,
  TriviaDifficultyFilter,
  TriviaQuestion,
} from '../types/trivia.types.js';
import { AUTO_ENGINEERING_BANK } from './banks/autoEngineeringBank.js';
import { BASKETBALL_BANK } from './banks/basketballBank.js';
import { ENTERTAINMENT_SPORTS_BANK } from './banks/entertainmentSportsBank.js';
import { EXPANSION_CORE_BANK } from './banks/expansionCoreBank.js';
import { EXPANSION_SPORTS_MEDIA_BANK } from './banks/expansionSportsMediaBank.js';
import { EXPANSION_TECH_WORLD_BANK } from './banks/expansionTechWorldBank.js';
import { MCU_BANK } from './banks/mcuBank.js';
import { MUSIC_CULTURE_FINANCE_BANK } from './banks/musicCultureFinanceBank.js';
import { NATURE_HEALTH_BANK } from './banks/natureHealthBank.js';
import { PH_CORE_BANK } from './banks/phCoreBank.js';
import { PH_GEO_LAW_BANK } from './banks/phGeoLawBank.js';
import { PH_MEDIA_BRANDS_BANK } from './banks/phMediaBrandsBank.js';
import { POLITICS_MYTH_BANK } from './banks/politicsMythBank.js';
import { TECH_GAMING_BANK } from './banks/techGamingBank.js';

export const TRIVIA_CATEGORIES: TriviaCategoryMeta[] = [
  {
    id: 'PH_GENERAL_TERMS',
    label: 'PH General Knowledge & Terms',
    shortCode: 'PH',
    description: 'Filipino cultural terms, values, festivals, symbols, and everyday Pinoy concepts.',
    accent: 'amber',
  },
  {
    id: 'NBA',
    label: 'NBA Basketball',
    shortCode: 'NBA',
    description: 'Legends, rules, Filipino-NBA ties, and verified 2024–2026 champions & MVPs.',
    accent: 'orange',
  },
  {
    id: 'PBA',
    label: 'PBA Basketball',
    shortCode: 'PBA',
    description: 'Asia’s first pro league, 4-point line era, June Mar, Ginebra, Meralco & legends.',
    accent: 'cyan',
  },
  {
    id: 'GEOGRAPHY',
    label: 'PH & World Geography',
    shortCode: 'GEO',
    description: 'Philippine islands, peaks, provinces, rivers, plus ASEAN & world landmarks.',
    accent: 'emerald',
  },
  {
    id: 'PH_LAW',
    label: 'Philippine Law & Maxims',
    shortCode: 'LAW',
    description: '1987 Constitution, landmark Republic Acts, courts, and classic Latin legal terms.',
    accent: 'violet',
  },
  {
    id: 'PBB_2018_2026',
    label: 'Pinoy Big Brother (2018–2026)',
    shortCode: 'PBB',
    description: 'Otso, Connect, Kumunity S10, Gen 11, Celebrity Collab 2025–2026 & Bahay ni Kuya.',
    accent: 'rose',
  },
  {
    id: 'BRANDS',
    label: 'Philippine & Global Brands',
    shortCode: 'BRND',
    description: 'Iconic Pinoy companies, mall & food staples, fintechs, and global favorites in PH.',
    accent: 'sky',
  },
  {
    id: 'PH_HISTORY',
    label: 'Philippine History & Heritage',
    shortCode: 'HIS',
    description: 'National heroes, Katipunan, EDSA 1986, treaties, and defining historical moments.',
    accent: 'indigo',
  },
  {
    id: 'PH_SHOWBIZ_OPM',
    label: 'Pinoy Showbiz & OPM',
    shortCode: 'POP',
    description: 'OPM bands, P-pop icons, classic Pinoy films, teleseryes, and Miss Universe PH.',
    accent: 'fuchsia',
  },
  {
    id: 'PH_FOOD_LIFESTYLE',
    label: 'Pinoy Cuisine & Everyday Life',
    shortCode: 'FOOD',
    description: 'Regional dishes, street food favorites, merienda classics, and dining customs.',
    accent: 'teal',
  },
  {
    id: 'SCIENCE_TECH_AI',
    label: 'Science, Tech & AI',
    shortCode: 'TECH',
    description: 'General science, space, AI/LLMs, gadgets, internet, and Philippine STEM milestones.',
    accent: 'cyan',
  },
  {
    id: 'GAMING_ESPORTS_ANIME',
    label: 'Gaming, Esports & Anime',
    shortCode: 'GAME',
    description: 'MLBB M-Series & MPL PH, Dota 2, Valorant, iconic games, and classic-to-modern anime.',
    accent: 'fuchsia',
  },
  {
    id: 'MOVIES_KDRAMA_POP',
    label: 'Movies, K-Drama & Global Pop',
    shortCode: 'CINE',
    description: 'Hollywood Oscars, Marvel/DC, Netflix hits, K-Pop powerhouses & iconic K-Dramas.',
    accent: 'pink',
  },
  {
    id: 'PH_SPORTS_BEYOND_PBA',
    label: 'PH Sports Beyond PBA',
    shortCode: 'SPRT',
    description: 'Pacquiao, Hidilyn, Carlos Yulo, Alex Eala, UAAP/NCAA, PVL Volleyball & Gilas.',
    accent: 'lime',
  },
  {
    id: 'PH_POLITICS_ECON',
    label: 'PH Politics, Gov & Economy',
    shortCode: 'ECON',
    description: 'Presidents, agencies, Bangko Sentral, PSE, taxes, OFWs, BPOs & PH business.',
    accent: 'yellow',
  },
  {
    id: 'WORLD_HISTORY_MYTH_LIT',
    label: 'World History, Myth & Lit',
    shortCode: 'MYTH',
    description: 'Greek, Norse & Pinoy mythology, world empires, and classic global & PH literature.',
    accent: 'purple',
  },
  {
    id: 'CARS_AVIATION_ENG',
    label: 'Cars, Aviation & Engineering',
    shortCode: 'AUTO',
    description: 'Supercars, F1 2024–2026 champs, PAL, iconic jets, CCLEX & megastructures.',
    accent: 'blue',
  },
  {
    id: 'ANIMALS_NATURE',
    label: 'Animals, Nature & Environment',
    shortCode: 'NAT',
    description: 'Philippine endemic wildlife, marine wonders, climate, biomes & global fauna.',
    accent: 'emerald',
  },
  {
    id: 'HEALTH_MEDICINE',
    label: 'Health, Medicine & Human Body',
    shortCode: 'MED',
    description: 'Human anatomy, nutrition, vaccines, landmark medical breakthroughs & PH health.',
    accent: 'rose',
  },
  {
    id: 'WORLD_MUSIC',
    label: 'World Music & Global Artists',
    shortCode: 'MUS',
    description: 'Global pop, rock, R&B, hip-hop legends, Grammys, instruments & iconic songs.',
    accent: 'violet',
  },
  {
    id: 'RELIGION_CULTURE',
    label: 'Religion, Philosophy & Cultures',
    shortCode: 'CULT',
    description: 'World faiths, Philippine fiestas, classical philosophy, UNESCO & global customs.',
    accent: 'amber',
  },
  {
    id: 'BUSINESS_FINANCE',
    label: 'Business, Finance & Investing',
    shortCode: 'FIN',
    description: 'Personal finance, stocks, Pag-IBIG MP2, crypto, startups & global business icons.',
    accent: 'sky',
  },
  {
    id: 'MCU',
    label: 'Marvel Cinematic Universe',
    shortCode: 'MCU',
    description: 'Avengers, Infinity Saga, Multiverse Saga, Infinity Stones, TVA, Wakanda & icons.',
    accent: 'rose',
  },
];

export const TRIVIA_CATEGORY_MAP: Record<TriviaConcreteCategoryId, TriviaCategoryMeta> =
  TRIVIA_CATEGORIES.reduce((acc, meta) => {
    acc[meta.id] = meta;
    return acc;
  }, {} as Record<TriviaConcreteCategoryId, TriviaCategoryMeta>);

export const TRIVIA_QUESTION_BANK: TriviaQuestion[] = [
  ...PH_CORE_BANK,
  ...PH_GEO_LAW_BANK,
  ...BASKETBALL_BANK,
  ...PH_MEDIA_BRANDS_BANK,
  ...TECH_GAMING_BANK,
  ...ENTERTAINMENT_SPORTS_BANK,
  ...POLITICS_MYTH_BANK,
  ...AUTO_ENGINEERING_BANK,
  ...NATURE_HEALTH_BANK,
  ...MUSIC_CULTURE_FINANCE_BANK,
  ...EXPANSION_CORE_BANK,
  ...EXPANSION_SPORTS_MEDIA_BANK,
  ...EXPANSION_TECH_WORLD_BANK,
  ...MCU_BANK,
];

export function getTriviaCategoryLabel(category: TriviaCategoryId): string {
  if (category === 'MIXED') return `Pinoy Executive Mix (All ${TRIVIA_CATEGORIES.length})`;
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
