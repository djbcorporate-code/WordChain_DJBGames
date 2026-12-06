import {
  NOREPEAT_DEFAULT_SETTINGS,
  NoRepeatAnswerOption,
  NoRepeatAnswerValidationResult,
  NoRepeatPrompt,
  NoRepeatRarity,
} from '../types/norepeat.types.js';
import { levenshteinDistance } from '../trivia/TriviaAnswerMatcher.js';

const RARITY_PRIORITY: Record<NoRepeatRarity, number> = {
  COMMON: 3,
  MEDIUM: 2,
  RARE: 1,
};

/**
 * Connector words commonly omitted in acronyms (e.g. "University of the Philippines" -> "UP").
 */
const ACRONYM_STRICT_CONNECTORS = new Set([
  'of',
  'the',
  'and',
  'for',
  'in',
  'on',
  'at',
  'to',
  'a',
  'an',
  'ng',
  'sa',
  'na',
  'ni',
  'ang',
  'mga',
  'de',
  'del',
  'dela',
  'la',
  'el',
  'los',
  'las',
  'y',
]);

/**
 * Minimal connectors skipped while retaining "of"/"de"/"del"/"la" (e.g. "DOST", "ADMU", "DLSU", "CDO").
 */
const ACRONYM_SOFT_CONNECTORS = new Set([
  'the',
  'a',
  'an',
  'and',
  'in',
  'for',
  'ng',
  'na',
  'sa',
  'ni',
  'ang',
  'mga',
]);

/**
 * Common Philippine & English shorthand tokens expanded for equitable matching.
 */
const TOKEN_ABBREVIATIONS: Record<string, string> = {
  mt: 'mount',
  mtn: 'mountain',
  st: 'saint',
  sta: 'santa',
  sto: 'santo',
  brgy: 'barangay',
  bgy: 'barangay',
  gen: 'general',
  occ: 'occidental',
  ori: 'oriental',
  univ: 'university',
  dept: 'department',
  natl: 'national',
  intl: 'international',
  ave: 'avenue',
  blvd: 'boulevard',
  rd: 'road',
  hwy: 'highway',
  expwy: 'expressway',
  expy: 'expressway',
  gov: 'government',
  govt: 'government',
  pres: 'president',
  sen: 'senator',
  dr: 'doctor',
  cty: 'city',
  prov: 'province',
  isl: 'island',
  volc: 'volcano',
  hosp: 'hospital',
  sch: 'school',
  coll: 'college',
  jr: 'junior',
  sr: 'senior',
  fest: 'festival',
};

/**
 * Generic descriptor tokens that must NEVER match on their own as shortened answers
 * (e.g., typing "city" shouldn't match "Quezon City"). Exact single-word answers still match in Pass 1/2.
 */
const GENERIC_TOKENS = new Set([
  'city',
  'province',
  'region',
  'municipality',
  'town',
  'barangay',
  'brgy',
  'metro',
  'mount',
  'mountain',
  'volcano',
  'river',
  'lake',
  'falls',
  'waterfall',
  'waterfalls',
  'bay',
  'sea',
  'strait',
  'gulf',
  'island',
  'islands',
  'beach',
  'cave',
  'caves',
  'hill',
  'hills',
  'valley',
  'park',
  'plaza',
  'bridge',
  'road',
  'street',
  'avenue',
  'boulevard',
  'highway',
  'expressway',
  'line',
  'station',
  'airport',
  'port',
  'mall',
  'center',
  'church',
  'cathedral',
  'basilica',
  'shrine',
  'monument',
  'museum',
  'fort',
  'palace',
  'tower',
  'university',
  'college',
  'school',
  'academy',
  'institute',
  'high',
  'state',
  'national',
  'philippine',
  'philippines',
  'pilipinas',
  'pinoy',
  'filipino',
  'department',
  'bureau',
  'office',
  'commission',
  'authority',
  'council',
  'board',
  'corporation',
  'agency',
  'administration',
  'service',
  'bank',
  'republic',
  'festival',
  'fiesta',
  'day',
  'week',
  'month',
  'battle',
  'cry',
  'treaty',
  'revolution',
  'people',
  'power',
  'north',
  'south',
  'east',
  'west',
  'norte',
  'sur',
  'oriental',
  'occidental',
  'central',
  'upper',
  'lower',
  'new',
  'old',
  'san',
  'santa',
  'santo',
  'saint',
  'del',
  'dela',
  'de',
  'los',
  'las',
  'la',
  'el',
  'ng',
  'sa',
  'na',
  'ni',
  'ang',
  'mga',
  'and',
  'the',
  'of',
  'in',
  'for',
  'at',
  'on',
  'by',
  'to',
  'with',
  'president',
  'general',
  'doctor',
  'senator',
  'king',
  'queen',
  'super',
  'hot',
  'fried',
  'sweet',
  'spicy',
  'sour',
  'grilled',
  'roasted',
  'baked',
  'steamed',
  'iced',
  'fresh',
  'green',
  'red',
  'blue',
  'white',
  'black',
  'yellow',
  'gold',
  'golden',
  'silver',
  'brown',
  'pink',
  'chicken',
  'pork',
  'beef',
  'fish',
  'shrimp',
  'rice',
  'soup',
  'stew',
  'sauce',
  'salad',
  'cake',
  'bread',
  'pie',
  'juice',
  'milk',
  'coffee',
  'tea',
  'ice',
  'cream',
  'water',
  'sugar',
  'team',
  'club',
  'group',
  'band',
  'show',
  'tv',
  'movie',
  'song',
  'game',
  'house',
  'home',
  'store',
  'shop',
  'food',
  'foods',
  'express',
  'air',
  'airlines',
  'jose',
  'juan',
  'maria',
  'pedro',
  'antonio',
  'manuel',
  'carlos',
  'luis',
  'miguel',
  'francisco',
  'ramon',
  'ferdinand',
  'emilio',
  'andres',
  'junior',
  'senior',
  'jr',
  'sr',
  'ii',
  'iii',
  'iv',
]);

/**
 * Normalizes a word or phrase for fair matching in MindDodge:
 * - Folds diacritics/accents (e.g. "Santo Niño" -> "santo nino")
 * - Lowercases, strips punctuation and leading articles ("the", "a", "an", "ang", "mga")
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

  s = s.replace(/^(the|a|an|ang|mga)\s+/i, '').trim();
  return s;
}

function expandNormalizedTokens(normalized: string): string[] {
  const rawTokens = normalized.split(' ').filter(Boolean);
  return rawTokens.map((tok, idx) => {
    if (tok === 'or' && rawTokens.length >= 2 && idx > 0) {
      return 'oriental';
    }
    return TOKEN_ABBREVIATIONS[tok] ?? tok;
  });
}

function getAllowedEditDistance(normalizedCandidate: string): number {
  const compactLen = normalizedCandidate.replace(/\s+/g, '').length;
  if (compactLen <= 3) return 0;
  if (compactLen <= 6) return 1;
  return 2;
}

function getConsonantSkeleton(word: string): string {
  return word.replace(/[aeiou]/g, '').replace(/(.)\1+/g, '$1');
}

function generatePhraseAcronyms(tokens: string[]): { code: string; weight: number }[] {
  if (tokens.length < 2) return [];
  const results: { code: string; weight: number }[] = [];
  const seen = new Set<string>();

  const push = (code: string, weight: number) => {
    if (code.length >= 2 && !seen.has(code)) {
      seen.add(code);
      results.push({ code, weight });
    }
  };

  // Full initials (e.g. "Ateneo de Manila University" -> "admu", "Cagayan de Oro" -> "cdo", "Department of Health" -> "doh")
  push(tokens.map((t) => t[0]).join(''), 3);

  // Content initials skipping common connectors (e.g. "University of the Philippines" -> "up", "Pamantasan ng Lungsod ng Maynila" -> "plm")
  const strictTokens = tokens.filter((t) => !ACRONYM_STRICT_CONNECTORS.has(t));
  if (strictTokens.length >= 2) {
    push(strictTokens.map((t) => t[0]).join(''), 2);
  }

  // Soft content initials keeping "of"/"de"/"del"/"la" (e.g. "Department of Science and Technology" -> "dost")
  const softTokens = tokens.filter((t) => !ACRONYM_SOFT_CONNECTORS.has(t));
  if (softTokens.length >= 2) {
    push(softTokens.map((t) => t[0]).join(''), 2);
  }

  return results;
}

function matchesOrderedTokenPrefixes(inputTokens: string[], candTokens: string[]): {
  matched: boolean;
  consecutiveFromStart: boolean;
  hasNonGeneric: boolean;
  matchedCharLen: number;
} {
  if (inputTokens.length < 2 || candTokens.length < inputTokens.length) {
    return { matched: false, consecutiveFromStart: false, hasNonGeneric: false, matchedCharLen: 0 };
  }

  let candIdx = 0;
  let consecutiveFromStart = true;
  let hasNonGeneric = false;
  let hasSubstantialToken = false;
  let matchedCharLen = 0;

  for (let i = 0; i < inputTokens.length; i++) {
    const it = inputTokens[i];
    let foundAt = -1;

    for (let j = candIdx; j < candTokens.length; j++) {
      const ct = candTokens[j];
      const exact = ct === it;
      const stdPrefix = it.length >= 2 && ct.startsWith(it);
      const trailingDirInitial =
        it.length === 1 && i > 0 && inputTokens[0].length >= 3 && ct.startsWith(it);

      if (exact || stdPrefix || trailingDirInitial) {
        foundAt = j;
        if (!GENERIC_TOKENS.has(ct) && (exact || it.length >= 2 || (trailingDirInitial && inputTokens[0].length >= 4))) {
          hasNonGeneric = true;
        }
        if (it.length >= 3 || exact) {
          hasSubstantialToken = true;
        }
        matchedCharLen += ct.length;
        break;
      }
    }

    if (foundAt === -1) {
      return { matched: false, consecutiveFromStart: false, hasNonGeneric: false, matchedCharLen: 0 };
    }
    if (foundAt !== i) {
      consecutiveFromStart = false;
    }
    candIdx = foundAt + 1;
  }

  const matched = hasNonGeneric && hasSubstantialToken;
  return { matched, consecutiveFromStart, hasNonGeneric, matchedCharLen };
}

interface PreparedCandidate {
  option: NoRepeatAnswerOption;
  isCanonical: boolean;
  norm: string;
  compact: string;
  tokens: string[];
  expandedNorm: string;
  expandedCompact: string;
  expandedTokens: string[];
}

function prepareCandidates(prompt: NoRepeatPrompt): PreparedCandidate[] {
  const list: PreparedCandidate[] = [];
  for (const option of prompt.answers) {
    const rawItems: { text: string; isCanonical: boolean }[] = [
      { text: option.word, isCanonical: true },
      ...(option.aliases || []).map((a) => ({ text: a, isCanonical: false })),
    ];

    for (const item of rawItems) {
      const norm = normalizeNoRepeatText(item.text);
      if (!norm) continue;
      const tokens = norm.split(' ').filter(Boolean);
      const expandedTokens = expandNormalizedTokens(norm);
      const expandedNorm = expandedTokens.join(' ');
      list.push({
        option,
        isCanonical: item.isCanonical,
        norm,
        compact: norm.replace(/\s+/g, ''),
        tokens,
        expandedNorm,
        expandedCompact: expandedTokens.join(''),
        expandedTokens,
      });
    }
  }
  return list;
}

/**
 * Validates a user's answer against a prompt's curated valid answer pool
 * with Krillion-style forgiving matching:
 * 1. Exact canonical match
 * 2. Exact alias or PH shorthand match (e.g. "Mt. Apo", "Sta. Rosa", "Brgy. Ginebra")
 * 3. Acronym & consonant-skeleton match (e.g. "UP", "ADMU", "QC", "CDO", "DOH", "MNL")
 * 4. Shortened word / prefix / portmanteau / distinctive token match (e.g. "Rizal", "CamSur", "Neg Occ", "Bora", "Sini")
 * 5. Fuzzy Levenshtein typo tolerance on full phrases & distinctive tokens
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
  const expandedTokens = expandNormalizedTokens(normalizedInput);
  const expandedInput = expandedTokens.join(' ');
  const expandedCompact = expandedTokens.join('');

  const candidates = prepareCandidates(prompt);

  // Pass 1: Exact canonical match
  for (const c of candidates) {
    if (!c.isCanonical) continue;
    if (
      c.norm === normalizedInput ||
      c.compact === compactInput ||
      c.expandedNorm === expandedInput ||
      c.expandedCompact === expandedCompact
    ) {
      return {
        valid: true,
        canonicalWord: c.option.word,
        rarity: c.option.rarity,
        matchType: 'EXACT',
      };
    }
  }

  // Pass 2: Exact alias match (including standard PH shorthand expansions)
  for (const c of candidates) {
    if (c.isCanonical) continue;
    if (
      c.norm === normalizedInput ||
      c.compact === compactInput ||
      c.expandedNorm === expandedInput ||
      c.expandedCompact === expandedCompact
    ) {
      return {
        valid: true,
        canonicalWord: c.option.word,
        rarity: c.option.rarity,
        matchType: 'ALIAS',
      };
    }
  }

  // Pass 3: Acronym & Pinoy texting consonant-skeleton matching
  if (compactInput.length >= 2 && /^[a-z0-9]+$/.test(compactInput)) {
    const acronymHits = new Map<string, { option: NoRepeatAnswerOption; score: number }>();

    for (const c of candidates) {
      const acronyms = [
        ...generatePhraseAcronyms(c.tokens),
        ...generatePhraseAcronyms(c.expandedTokens),
      ];
      for (const acr of acronyms) {
        if (acr.code === compactInput) {
          const score =
            acr.weight * 100 +
            (c.isCanonical ? 15 : 0) +
            RARITY_PRIORITY[c.option.rarity];
          const prev = acronymHits.get(c.option.word);
          if (!prev || score > prev.score) {
            acronymHits.set(c.option.word, { option: c.option, score });
          }
        }
      }
    }

    if (acronymHits.size > 0) {
      // For auto-generated 2-letter acronyms (e.g. "UP"), require uniqueness so ambiguous pairs don't auto-guess.
      // Explicit 2-letter aliases in the bank already resolve cleanly in Pass 2.
      if (compactInput.length >= 3 || acronymHits.size === 1) {
        const best = Array.from(acronymHits.values()).sort((a, b) => b.score - a.score)[0];
        return {
          valid: true,
          canonicalWord: best.option.word,
          rarity: best.option.rarity,
          matchType: 'ACRONYM',
        };
      }
    }

    // Consonant-only texting abbreviations (e.g. "mnl" -> "Manila", "mkt" -> "Makati", "cvt" -> "Cavite", "brcy" -> "Boracay")
    if (compactInput.length >= 3 && /^[bcdfghjklmnpqrstvwxyz]+$/.test(compactInput)) {
      const skeletonHits = new Map<string, { option: NoRepeatAnswerOption; score: number }>();
      for (const c of candidates) {
        if (c.tokens.length !== 1) continue;
        const word = c.tokens[0];
        if (word.length < 5 || word.length > 14) continue;
        if (word[0] !== compactInput[0]) continue;
        const skel = getConsonantSkeleton(word);
        if (skel === compactInput) {
          const score =
            (c.isCanonical ? 20 : 10) + RARITY_PRIORITY[c.option.rarity];
          const prev = skeletonHits.get(c.option.word);
          if (!prev || score > prev.score) {
            skeletonHits.set(c.option.word, { option: c.option, score });
          }
        }
      }
      if (skeletonHits.size > 0) {
        const best = Array.from(skeletonHits.values()).sort((a, b) => b.score - a.score)[0];
        return {
          valid: true,
          canonicalWord: best.option.word,
          rarity: best.option.rarity,
          matchType: 'ACRONYM',
        };
      }
    }
  }

  // Pass 4: Krillion-style shortened words, distinctive tokens, multi-word prefixes & portmanteaus
  const shortHits = new Map<string, { option: NoRepeatAnswerOption; score: number }>();
  const recordShortHit = (option: NoRepeatAnswerOption, score: number) => {
    const prev = shortHits.get(option.word);
    if (!prev || score > prev.score) {
      shortHits.set(option.word, { option, score });
    }
  };

  if (expandedTokens.length === 1) {
    const tok = expandedTokens[0];

    // 4a. Distinctive single-word exact token inside a multi-word answer (e.g. "rizal" -> "Jose Rizal", "mayon" -> "Mayon Volcano")
    if (tok.length >= 3 && !GENERIC_TOKENS.has(tok)) {
      for (const c of candidates) {
        if (c.expandedTokens.length < 2) continue;
        const idx = c.expandedTokens.indexOf(tok);
        if (idx === -1) continue;
        // Avoid accidental middle-token "manila" hits when another school has Manila inside its title
        if (tok === 'manila' && idx > 0 && idx < c.expandedTokens.length - 1) continue;

        const isFirst = idx === 0;
        const isLast = idx === c.expandedTokens.length - 1;
        const positionBonus = isFirst ? 320 : isLast ? 300 : 250;
        const score =
          positionBonus +
          (c.isCanonical ? 15 : 0) +
          Math.max(0, 12 - c.expandedTokens.length * 2) +
          RARITY_PRIORITY[c.option.rarity];
        recordShortHit(c.option, score);
      }
    }

    // 4b. Compound portmanteau shorthand (e.g. "camsur" -> "Camarines Sur", "negocc" -> "Negros Occidental", "gensan" -> "General Santos", "sanmig" -> "San Miguel")
    if (shortHits.size === 0 && expandedCompact.length >= 5 && !GENERIC_TOKENS.has(expandedCompact)) {
      for (const c of candidates) {
        if (c.expandedTokens.length < 2) continue;
        for (let k = 2; k <= expandedCompact.length - 2; k++) {
          const partA = expandedCompact.slice(0, k);
          const partB = expandedCompact.slice(k);
          if (partA.length < 3 && partB.length < 3) continue;
          const res = matchesOrderedTokenPrefixes([partA, partB], c.expandedTokens);
          if (res.matched && res.consecutiveFromStart) {
            const coverage = expandedCompact.length / Math.max(1, res.matchedCharLen);
            const score =
              220 +
              Math.round(coverage * 40) +
              (c.isCanonical ? 10 : 0) +
              RARITY_PRIORITY[c.option.rarity];
            recordShortHit(c.option, score);
            break;
          }
        }
      }
    }

    // 4c. Single-word prefix truncation (e.g. "bora" -> "Boracay", "zambo" -> "Zamboanga City", "sini" -> "Sinigang", "boni" -> "Andres Bonifacio")
    if (shortHits.size === 0 && tok.length >= 3 && !GENERIC_TOKENS.has(tok)) {
      const prefixMatches = new Map<string, { option: NoRepeatAnswerOption; score: number }>();

      for (const c of candidates) {
        const firstIsGenericMulti =
          c.expandedTokens.length >= 2 && GENERIC_TOKENS.has(c.expandedTokens[0]);
        const extendsPastGeneric =
          !firstIsGenericMulti || tok.length > c.expandedTokens[0].length + 1;

        if (
          extendsPastGeneric &&
          c.expandedCompact.startsWith(tok) &&
          c.expandedCompact.length > tok.length
        ) {
          const ratio = tok.length / c.expandedTokens[0].length;
          if (tok.length >= 4 || ratio >= 0.42 || c.expandedTokens[0].length <= 8) {
            const score =
              180 +
              Math.round((tok.length / c.expandedCompact.length) * 50) +
              (c.isCanonical ? 15 : 0) +
              RARITY_PRIORITY[c.option.rarity];
            const prev = prefixMatches.get(c.option.word);
            if (!prev || score > prev.score) {
              prefixMatches.set(c.option.word, { option: c.option, score });
            }
          }
        }

        if (tok.length >= 4) {
          for (let i = 0; i < c.expandedTokens.length; i++) {
            const ct = c.expandedTokens[i];
            if (GENERIC_TOKENS.has(ct) || ct.length <= tok.length) continue;
            if (ct.startsWith(tok)) {
              const score =
                (i === 0 ? 175 : i === c.expandedTokens.length - 1 ? 165 : 145) +
                Math.round((tok.length / ct.length) * 40) +
                (c.isCanonical ? 12 : 0) +
                RARITY_PRIORITY[c.option.rarity];
              const prev = prefixMatches.get(c.option.word);
              if (!prev || score > prev.score) {
                prefixMatches.set(c.option.word, { option: c.option, score });
              }
            }
          }
        }
      }

      // 3-char truncations require either high coverage (>= 45%) or a unique prompt candidate
      if (prefixMatches.size > 0) {
        const sorted = Array.from(prefixMatches.values()).sort((a, b) => b.score - a.score);
        if (tok.length >= 4 || sorted.length === 1 || sorted[0].score >= 218) {
          recordShortHit(sorted[0].option, sorted[0].score);
        }
      }
    }
  } else if (expandedTokens.length >= 2 && expandedCompact.length >= 4) {
    // 4d. Multi-word ordered prefix shorthand (e.g. "cam sur" -> "Camarines Sur", "neg occ" -> "Negros Occidental", "choc hills" -> "Chocolate Hills", "ilocos n" -> "Ilocos Norte")
    for (const c of candidates) {
      const res = matchesOrderedTokenPrefixes(expandedTokens, c.expandedTokens);
      if (res.matched) {
        const coverage = expandedCompact.length / Math.max(1, c.expandedCompact.length);
        const score =
          (res.consecutiveFromStart ? 280 : 240) +
          Math.round(coverage * 60) +
          (c.isCanonical ? 15 : 0) +
          RARITY_PRIORITY[c.option.rarity];
        recordShortHit(c.option, score);
      }
    }
  }

  if (shortHits.size > 0) {
    const best = Array.from(shortHits.values()).sort((a, b) => b.score - a.score)[0];
    return {
      valid: true,
      canonicalWord: best.option.word,
      rarity: best.option.rarity,
      matchType: 'SHORTENED',
    };
  }

  // Pass 5: Fuzzy typo tolerance (full phrase/alias + distinctive token 1-edit tolerance)
  let bestOption: NoRepeatAnswerOption | null = null;
  let bestDistance = Number.POSITIVE_INFINITY;
  let bestPriority = -1;

  for (const c of candidates) {
    const maxDist = getAllowedEditDistance(c.expandedNorm);
    if (maxDist > 0) {
      const dist = Math.min(
        levenshteinDistance(normalizedInput, c.norm),
        levenshteinDistance(compactInput, c.compact),
        levenshteinDistance(expandedInput, c.expandedNorm),
        levenshteinDistance(expandedCompact, c.expandedCompact)
      );
      if (
        dist <= maxDist &&
        (dist < bestDistance ||
          (dist === bestDistance && RARITY_PRIORITY[c.option.rarity] > bestPriority))
      ) {
        bestDistance = dist;
        bestPriority = RARITY_PRIORITY[c.option.rarity];
        bestOption = c.option;
      }
    }

    // Distinctive single-word token typo tolerance (e.g. "bonifaco" -> "Andres Bonifacio", "pinatbo" -> "Mount Pinatubo")
    if (
      expandedTokens.length === 1 &&
      expandedCompact.length >= 5 &&
      !GENERIC_TOKENS.has(expandedCompact) &&
      c.expandedTokens.length >= 2
    ) {
      for (const ct of c.expandedTokens) {
        if (ct.length < 5 || GENERIC_TOKENS.has(ct)) continue;
        const tokenDist = levenshteinDistance(expandedCompact, ct);
        if (
          tokenDist <= 1 &&
          (tokenDist < bestDistance ||
            (tokenDist === bestDistance && RARITY_PRIORITY[c.option.rarity] > bestPriority))
        ) {
          bestDistance = tokenDist;
          bestPriority = RARITY_PRIORITY[c.option.rarity];
          bestOption = c.option;
        }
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
 * Returns the typing countdown duration in seconds for a given level.
 * Default curve: Level 1 = 20s, -1s per level, floored at 5s (Level 16+).
 */
export function getNoRepeatTimerForLevel(
  level: number,
  initialTimerSec = NOREPEAT_DEFAULT_SETTINGS.initialTimerSec,
  minTimerSec = NOREPEAT_DEFAULT_SETTINGS.minTimerSec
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
