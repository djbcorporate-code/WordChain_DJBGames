import { TriviaMatchType, TriviaQuestion } from '../types/trivia.types.js';

const NUMBER_WORDS: Record<string, string> = {
  zero: '0',
  one: '1',
  two: '2',
  three: '3',
  four: '4',
  five: '5',
  six: '6',
  seven: '7',
  eight: '8',
  nine: '9',
  ten: '10',
  eleven: '11',
  twelve: '12',
  thirteen: '13',
  fourteen: '14',
  fifteen: '15',
  sixteen: '16',
  seventeen: '17',
  eighteen: '18',
  nineteen: '19',
  twenty: '20',
  first: '1st',
  second: '2nd',
  third: '3rd',
  fourth: '4th',
  fifth: '5th',
  sixth: '6th',
  seventh: '7th',
  eighth: '8th',
  ninth: '9th',
  tenth: '10th',
};

const LEADING_FILLERS = [
  /^the answer is\s+/i,
  /^answer is\s+/i,
  /^it is\s+/i,
  /^it's\s+/i,
  /^its\s+/i,
  /^this is\s+/i,
  /^that is\s+/i,
];

/**
 * Normalizes a trivia response or canonical answer for fair comparison:
 * - Strips accents/diacritics
 * - Lowercases and replaces symbols/punctuation
 * - Strips common filler prefixes and leading articles (a/an/the)
 * - Normalizes small number words to digits
 */
export function normalizeTriviaText(raw: string): string {
  if (!raw || typeof raw !== 'string') return '';

  let s = raw
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();

  for (const filler of LEADING_FILLERS) {
    s = s.replace(filler, '');
  }

  s = s
    .replace(/&/g, ' and ')
    .replace(/['’`]/g, '')
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  // Strip leading English and Filipino articles
  s = s.replace(/^(the|a|an|ang|si|mga)\s+/i, '').trim();

  if (!s) return '';

  const tokens = s.split(' ').map((tok) => NUMBER_WORDS[tok] ?? tok);
  return tokens.join(' ').trim();
}

export function levenshteinDistance(a: string, b: string): number {
  if (a === b) return 0;
  if (!a.length) return b.length;
  if (!b.length) return a.length;

  const prev = new Array<number>(b.length + 1);
  const curr = new Array<number>(b.length + 1);

  for (let j = 0; j <= b.length; j++) {
    prev[j] = j;
  }

  for (let i = 1; i <= a.length; i++) {
    curr[0] = i;
    const chA = a.charCodeAt(i - 1);
    for (let j = 1; j <= b.length; j++) {
      const cost = chA === b.charCodeAt(j - 1) ? 0 : 1;
      curr[j] = Math.min(prev[j] + 1, curr[j - 1] + 1, prev[j - 1] + cost);
    }
    for (let j = 0; j <= b.length; j++) {
      prev[j] = curr[j];
    }
  }

  return prev[b.length];
}

function isStrictlyNumeric(s: string): boolean {
  return /^[0-9]+$/.test(s.replace(/\s+/g, ''));
}

function maxAllowedTypos(targetNormalized: string): number {
  const compactLen = targetNormalized.replace(/\s+/g, '').length;
  if (compactLen <= 3 || isStrictlyNumeric(targetNormalized)) return 0;
  if (compactLen <= 6) return 1;
  if (compactLen <= 11) return 2;
  return 3;
}

export interface TriviaEvaluationResult {
  isCorrect: boolean;
  matchType: TriviaMatchType;
  matchedTarget?: string;
}

/**
 * Evaluates a free-text player submission against a question's canonical answer
 * and curated accepted aliases using deterministic exact + fuzzy matching.
 */
export function evaluateTriviaAnswer(
  submittedRaw: string,
  question: Pick<TriviaQuestion, 'canonicalAnswer' | 'acceptedAnswers'>
): TriviaEvaluationResult {
  const normSubmitted = normalizeTriviaText(submittedRaw);
  if (!normSubmitted) {
    return { isCorrect: false, matchType: 'NONE' };
  }

  const compactSubmitted = normSubmitted.replace(/\s+/g, '');
  const normCanonical = normalizeTriviaText(question.canonicalAnswer);
  const compactCanonical = normCanonical.replace(/\s+/g, '');

  // 1. Exact canonical match (also catches space-omitted forms like "upsidedown" == "upside down")
  if (normSubmitted === normCanonical || compactSubmitted === compactCanonical) {
    return {
      isCorrect: true,
      matchType: 'EXACT',
      matchedTarget: question.canonicalAnswer,
    };
  }

  // 2. Exact curated alias match
  const normalizedAliases = (question.acceptedAnswers || [])
    .map((raw) => ({ raw, norm: normalizeTriviaText(raw) }))
    .filter((entry) => entry.norm.length > 0);

  for (const alias of normalizedAliases) {
    if (normSubmitted === alias.norm || compactSubmitted === alias.norm.replace(/\s+/g, '')) {
      return {
        isCorrect: true,
        matchType: 'ALIAS',
        matchedTarget: alias.raw,
      };
    }
  }

  // 3. Fuzzy Levenshtein match against canonical & aliases (strictly guarded for short/numeric answers)
  const candidates = [
    { raw: question.canonicalAnswer, norm: normCanonical },
    ...normalizedAliases,
  ];

  for (const cand of candidates) {
    const allowed = maxAllowedTypos(cand.norm);
    if (allowed === 0) continue;

    // Never allow numeric submissions to fuzzy-match non-numeric targets or different numbers
    if (isStrictlyNumeric(normSubmitted)) continue;

    const candCompact = cand.norm.replace(/\s+/g, '');
    const dist = Math.min(
      levenshteinDistance(normSubmitted, cand.norm),
      levenshteinDistance(compactSubmitted, candCompact)
    );

    if (dist <= allowed) {
      return {
        isCorrect: true,
        matchType: 'FUZZY',
        matchedTarget: cand.raw,
      };
    }
  }

  return { isCorrect: false, matchType: 'NONE' };
}
