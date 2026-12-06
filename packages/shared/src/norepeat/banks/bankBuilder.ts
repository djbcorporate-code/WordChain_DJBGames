import {
  NoRepeatAnswerOption,
  NoRepeatConcreteCategoryId,
  NoRepeatPrompt,
  NoRepeatRarity,
} from '../../types/norepeat.types.js';

function parseTier(entries: string[], rarity: NoRepeatRarity): NoRepeatAnswerOption[] {
  return entries.map((raw) => {
    const parts = raw
      .split('|')
      .map((s) => s.trim())
      .filter(Boolean);
    const [word, ...aliases] = parts;
    return aliases.length > 0 ? { word, aliases, rarity } : { word, rarity };
  });
}

export function buildNoRepeatPrompt(
  id: string,
  category: NoRepeatConcreteCategoryId,
  prompt: string,
  common: string[],
  medium: string[],
  rare: string[]
): NoRepeatPrompt {
  return {
    id,
    category,
    prompt,
    answers: [
      ...parseTier(common, 'COMMON'),
      ...parseTier(medium, 'MEDIUM'),
      ...parseTier(rare, 'RARE'),
    ],
  };
}
