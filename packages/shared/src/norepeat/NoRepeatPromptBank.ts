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

export const NOREPEAT_PROMPT_BANK: NoRepeatPrompt[] = [
  ...PH_PROMPT_BANK,
  ...WORLD_GEOGRAPHY_BANK,
  ...WORLD_FOOD_BANK,
  ...WORLD_POP_CULTURE_BANK,
  ...WORLD_SPORTS_GAMING_BANK,
];

// Keep seeded runs started before the international bank rollout comparable on the daily board.
const INTERNATIONAL_DAILY_START = '2026-12-07';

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
  const pool = [...(dateKey < INTERNATIONAL_DAILY_START ? PH_PROMPT_BANK : NOREPEAT_PROMPT_BANK)];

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
