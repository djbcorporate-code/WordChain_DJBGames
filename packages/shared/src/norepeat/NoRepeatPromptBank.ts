import {
  NOREPEAT_DAILY_LEVELS,
  NoRepeatAnswerOption,
  NoRepeatCategoryId,
  NoRepeatPrompt,
} from '../types/norepeat.types.js';
import {
  createSeededRng,
  getNoRepeatDailyDateKey,
  pickWeightedSystemWord,
} from './NoRepeatMatcher.js';
import { ANIMALS_NATURE_BANK } from './banks/animalsNatureBank.js';
import { EVERYDAY_BANK } from './banks/everydayBank.js';
import { FOOD_DRINKS_BANK } from './banks/foodDrinksBank.js';
import { GEOGRAPHY_BANK } from './banks/geographyBank.js';
import { POP_CULTURE_BANK } from './banks/popCultureBank.js';
import { CIVICS_ADDITIONS, CIVICS_REVISIONS } from './banks/refresh/civics.js';
import { FOOD_ADDITIONS, FOOD_REVISIONS } from './banks/refresh/food.js';
import { GEOGRAPHY_ADDITIONS, GEOGRAPHY_REVISIONS } from './banks/refresh/geography.js';
import { NATURE_ADDITIONS, NATURE_REVISIONS } from './banks/refresh/nature.js';
import { PHILIPPINE_POP_ADDITIONS, PHILIPPINE_POP_REVISIONS } from './banks/refresh/philippinePop.js';
import { PHILIPPINE_SPORTS_ADDITIONS, PHILIPPINE_SPORTS_REVISIONS } from './banks/refresh/philippineSports.js';
import { WORLD_FOOD_ADDITIONS, WORLD_FOOD_REVISIONS } from './banks/refresh/worldFood.js';
import { WORLD_GEOGRAPHY_ADDITIONS, WORLD_GEOGRAPHY_REVISIONS } from './banks/refresh/worldGeography.js';
import { WORLD_POP_ADDITIONS, WORLD_POP_REVISIONS } from './banks/refresh/worldPop.js';
import { WORLD_SPORTS_ADDITIONS, WORLD_SPORTS_REVISIONS } from './banks/refresh/worldSports.js';
import { SPORTS_GAMING_BANK } from './banks/sportsGamingBank.js';
import { WORLD_FOOD_BANK } from './banks/worldFoodBank.js';
import { WORLD_GEOGRAPHY_BANK } from './banks/worldGeographyBank.js';
import { WORLD_POP_CULTURE_BANK } from './banks/worldPopCultureBank.js';
import { WORLD_SPORTS_GAMING_BANK } from './banks/worldSportsGamingBank.js';

const PH_PROMPT_BANK: NoRepeatPrompt[] = [
  ...GEOGRAPHY_BANK,
  ...FOOD_DRINKS_BANK,
  ...ANIMALS_NATURE_BANK,
  ...POP_CULTURE_BANK,
  ...SPORTS_GAMING_BANK,
  ...EVERYDAY_BANK,
];

const INTERNATIONAL_PROMPT_BANK: NoRepeatPrompt[] = [
  ...PH_PROMPT_BANK,
  ...WORLD_GEOGRAPHY_BANK,
  ...WORLD_FOOD_BANK,
  ...WORLD_POP_CULTURE_BANK,
  ...WORLD_SPORTS_GAMING_BANK,
];

const PROMPT_REVISIONS: Partial<Record<string, string | NoRepeatPrompt>> = {
  ...GEOGRAPHY_REVISIONS,
  ...FOOD_REVISIONS,
  ...NATURE_REVISIONS,
  ...PHILIPPINE_POP_REVISIONS,
  ...PHILIPPINE_SPORTS_REVISIONS,
  ...CIVICS_REVISIONS,
  ...WORLD_GEOGRAPHY_REVISIONS,
  ...WORLD_FOOD_REVISIONS,
  ...WORLD_POP_REVISIONS,
  ...WORLD_SPORTS_REVISIONS,
};

export const NOREPEAT_PROMPT_BANK: NoRepeatPrompt[] = [
  ...INTERNATIONAL_PROMPT_BANK.map((original) => {
    const revision = PROMPT_REVISIONS[original.id];
    return typeof revision === 'string' ? { ...original, prompt: revision } : revision ?? original;
  }),
  ...GEOGRAPHY_ADDITIONS,
  ...FOOD_ADDITIONS,
  ...NATURE_ADDITIONS,
  ...PHILIPPINE_POP_ADDITIONS,
  ...PHILIPPINE_SPORTS_ADDITIONS,
  ...CIVICS_ADDITIONS,
  ...WORLD_GEOGRAPHY_ADDITIONS,
  ...WORLD_FOOD_ADDITIONS,
  ...WORLD_POP_ADDITIONS,
  ...WORLD_SPORTS_ADDITIONS,
];

// Keep the prompt order and answer pools for challenges already published to the daily board.
const INTERNATIONAL_DAILY_START = '2026-12-07';
const REFRESHED_DAILY_START = '2026-12-10';

const PROMPT_BY_ID = new Map<string, NoRepeatPrompt>(
  NOREPEAT_PROMPT_BANK.map((prompt) => [prompt.id, prompt])
);

export function getNoRepeatPromptById(id: string): NoRepeatPrompt | undefined {
  return PROMPT_BY_ID.get(id);
}

export function getNoRepeatPromptsForCategory(category: NoRepeatCategoryId): NoRepeatPrompt[] {
  if (category === 'ALL') return NOREPEAT_PROMPT_BANK;
  return NOREPEAT_PROMPT_BANK.filter((p) => p.category === category);
}

/**
 * Picks the next prompt for a session without repeating recently seen prompts
 * until the entire pool for that category is exhausted.
 */
export function pickNextNoRepeatPrompt(
  category: NoRepeatCategoryId,
  usedPromptIds: Set<string>,
  rng: () => number = Math.random
): NoRepeatPrompt {
  const pool = getNoRepeatPromptsForCategory(category);
  const safePool = pool.length > 0 ? pool : NOREPEAT_PROMPT_BANK;
  let available = safePool.filter((p) => !usedPromptIds.has(p.id));
  if (available.length === 0) {
    usedPromptIds.clear();
    available = safePool;
  }
  const index = Math.floor(rng() * available.length);
  const chosen = available[index] ?? safePool[0];
  usedPromptIds.add(chosen.id);
  return chosen;
}

export interface NoRepeatSeededLevel {
  level: number;
  prompt: NoRepeatPrompt;
  systemWord: NoRepeatAnswerOption;
}

/**
 * Generates the deterministic 10-level Daily Challenge run for a given UTC date key
 * so every player faces the exact same prompts and secret System Words that day.
 */
export function buildDailyNoRepeatRun(
  dateKey: string = getNoRepeatDailyDateKey(),
  totalLevels: number = NOREPEAT_DAILY_LEVELS
): NoRepeatSeededLevel[] {
  const rng = createSeededRng(`djb-norepeat-daily:${dateKey}`);
  const previousBank = dateKey < INTERNATIONAL_DAILY_START ? PH_PROMPT_BANK : INTERNATIONAL_PROMPT_BANK;
  const pool = [...(dateKey < REFRESHED_DAILY_START ? previousBank : NOREPEAT_PROMPT_BANK)];

  // Fisher-Yates deterministic shuffle
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }

  const levels: NoRepeatSeededLevel[] = [];
  const count = Math.min(totalLevels, pool.length);
  for (let i = 0; i < count; i++) {
    const prompt = pool[i];
    const systemWord = pickWeightedSystemWord(prompt, rng);
    levels.push({
      level: i + 1,
      prompt,
      systemWord,
    });
  }
  return levels;
}
