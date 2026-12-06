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
  const combined = [
    ...parseTier(common, 'COMMON'),
    ...parseTier(medium, 'MEDIUM'),
    ...parseTier(rare, 'RARE'),
  ];

  // Deduplicate canonical words case-insensitively (preferring earlier/higher-popularity tier)
  const seen = new Map<string, NoRepeatAnswerOption>();
  const deduped: NoRepeatAnswerOption[] = [];

  for (const item of combined) {
    const key = item.word
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .trim();
    if (!key) continue;

    const existing = seen.get(key);
    if (!existing) {
      const cloned: NoRepeatAnswerOption = item.aliases?.length
        ? { ...item, aliases: [...item.aliases] }
        : { word: item.word, rarity: item.rarity };
      seen.set(key, cloned);
      deduped.push(cloned);
    } else if (item.aliases?.length) {
      const aliasSet = new Set((existing.aliases || []).map((a) => a.toLowerCase()));
      const merged = [...(existing.aliases || [])];
      for (const alias of item.aliases) {
        if (!aliasSet.has(alias.toLowerCase()) && alias.toLowerCase() !== existing.word.toLowerCase()) {
          aliasSet.add(alias.toLowerCase());
          merged.push(alias);
        }
      }
      existing.aliases = merged;
    }
  }

  return {
    id,
    category,
    prompt,
    answers: deduped,
  };
}
