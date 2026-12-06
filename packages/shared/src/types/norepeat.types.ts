import { GameMode, RoomChatMessage, RoomStatus } from './game.types.js';
import { AcademicRankTier, RankProgressionDelta } from './ranking.types.js';

export type NoRepeatConcreteCategoryId =
  | 'GEOGRAPHY'
  | 'FOOD_DRINKS'
  | 'ANIMALS_NATURE'
  | 'POP_CULTURE'
  | 'SPORTS_GAMING'
  | 'EVERYDAY';

export type NoRepeatCategoryId = 'ALL' | NoRepeatConcreteCategoryId;

export type NoRepeatRarity = 'COMMON' | 'MEDIUM' | 'RARE';

export type NoRepeatSoloMode = 'ENDLESS' | 'DAILY';

export type NoRepeatPhase = 'PROMPT' | 'REVEAL' | 'FINISHED';

export interface NoRepeatCategoryMeta {
  id: NoRepeatConcreteCategoryId;
  label: string;
  shortLabel: string;
  emoji: string;
  description: string;
  accentClass: string;
}

export interface NoRepeatAnswerOption {
  word: string;
  aliases?: string[];
  rarity: NoRepeatRarity;
}

export interface NoRepeatPrompt {
  id: string;
  category: NoRepeatConcreteCategoryId;
  prompt: string;
  answers: NoRepeatAnswerOption[];
}

export interface NoRepeatRoomSettings {
  category: NoRepeatCategoryId;
  initialTimerSec: number;
  minTimerSec: number;
  startingLives: number;
  maxLevels: number;
}

export const NOREPEAT_DEFAULT_SETTINGS: NoRepeatRoomSettings = {
  category: 'ALL',
  initialTimerSec: 15,
  minTimerSec: 5,
  startingLives: 3,
  maxLevels: 20,
};

export const NOREPEAT_DAILY_LEVELS = 10;
export const NOREPEAT_MIN_PLAYERS = 2;
export const NOREPEAT_MAX_PLAYERS = 8;

export const NOREPEAT_CATEGORIES: NoRepeatCategoryMeta[] = [
  {
    id: 'GEOGRAPHY',
    label: 'Geography & Flags',
    shortLabel: 'Geography',
    emoji: '🌍',
    description: 'Countries, flags, capitals, landmarks & Philippine regions.',
    accentClass: 'text-sky-300 border-sky-400/35 bg-sky-500/10',
  },
  {
    id: 'FOOD_DRINKS',
    label: 'Food & Drinks',
    shortLabel: 'Food',
    emoji: '🍜',
    description: 'Fruits, Filipino favorites, desserts, fast food & beverages.',
    accentClass: 'text-orange-300 border-orange-400/35 bg-orange-500/10',
  },
  {
    id: 'ANIMALS_NATURE',
    label: 'Animals & Nature',
    shortLabel: 'Nature',
    emoji: '🦁',
    description: 'Wildlife, ocean life, weather, plants & space.',
    accentClass: 'text-emerald-300 border-emerald-400/35 bg-emerald-500/10',
  },
  {
    id: 'POP_CULTURE',
    label: 'Pop Culture & Music',
    shortLabel: 'Pop Culture',
    emoji: '🎬',
    description: 'Movies, superheroes, anime, OPM, global artists & instruments.',
    accentClass: 'text-pink-300 border-pink-400/35 bg-pink-500/10',
  },
  {
    id: 'SPORTS_GAMING',
    label: 'Sports, Games & Tech',
    shortLabel: 'Sports & Tech',
    emoji: '🎮',
    description: 'Olympics, NBA, esports, MLBB/Dota, car & tech brands.',
    accentClass: 'text-violet-300 border-violet-400/35 bg-violet-500/10',
  },
  {
    id: 'EVERYDAY',
    label: 'Everyday & Wordplay',
    shortLabel: 'Everyday',
    emoji: '⚡',
    description: 'Classroom items, jobs, colors, body parts & kitchen essentials.',
    accentClass: 'text-amber-300 border-amber-400/35 bg-amber-500/10',
  },
];

export interface NoRepeatPlayerInGame {
  userId: string;
  username: string;
  avatarId: string;
  tier: AcademicRankTier;
  division: number;
  lives: number;
  maxLives: number;
  score: number;
  streak: number;
  bestStreak: number;
  levelsSurvived: number;
  totalAnswerTimeMs: number;
  answeredCount: number;
  isAlive: boolean;
  isReady: boolean;
  hasLockedAnswer: boolean;
  isDisconnected: boolean;
  disconnectedAt?: number;
  placement?: number;
}

export interface NoRepeatRoundState {
  level: number;
  maxLevels: number;
  promptId: string;
  category: NoRepeatConcreteCategoryId;
  promptText: string;
  durationSec: number;
  phase: NoRepeatPhase;
  phaseStartedAtUtc: number;
  phaseDeadlineUtc: number;
  serverNowUtc: number;
  totalValidAnswers: number;
}

export type NoRepeatOutcomeStatus = 'SAFE' | 'REPEATED' | 'TIMEOUT' | 'ELIMINATED';

export interface NoRepeatPlayerOutcome {
  userId: string;
  username: string;
  submittedRaw: string | null;
  matchedCanonical: string | null;
  rarity: NoRepeatRarity | null;
  status: NoRepeatOutcomeStatus;
  lostLife: boolean;
  livesAfter: number;
  pointsAwarded: number;
  totalScore: number;
  responseTimeMs: number | null;
}

export interface NoRepeatRoundResultPayload {
  level: number;
  promptId: string;
  category: NoRepeatConcreteCategoryId;
  promptText: string;
  systemWord: string;
  systemWordRarity: NoRepeatRarity;
  allValidAnswers: { word: string; rarity: NoRepeatRarity }[];
  outcomes: NoRepeatPlayerOutcome[];
  aliveCount: number;
  nextLevelDelayMs: number;
}

export interface NoRepeatRoomSummary {
  roomId: string;
  roomCode: string;
  gameType: 'NOREPEAT';
  mode: GameMode;
  status: RoomStatus;
  hostUserId: string;
  minPlayers: number;
  maxPlayers: number;
  settings: NoRepeatRoomSettings;
  players: NoRepeatPlayerInGame[];
  roundState?: NoRepeatRoundState;
  lastRoundResult?: NoRepeatRoundResultPayload;
  roundHistory: NoRepeatRoundResultPayload[];
  chatHistory: RoomChatMessage[];
}

export interface NoRepeatAnswerValidationResult {
  valid: boolean;
  canonicalWord?: string;
  rarity?: NoRepeatRarity;
  matchType?: 'EXACT' | 'ALIAS' | 'FUZZY';
  reason?: 'EMPTY' | 'NOT_MATCHED';
}

export interface NoRepeatSubmitFeedbackPayload {
  accepted: boolean;
  matchedCanonical?: string;
  rarity?: NoRepeatRarity;
  submittedRaw: string;
  reason?: string;
}

export interface NoRepeatMatchEndedPayload {
  winnerId: string;
  isDraw?: boolean;
  standings: NoRepeatPlayerInGame[];
  deltas: Record<string, RankProgressionDelta>;
  roundHistory: NoRepeatRoundResultPayload[];
}

export interface NoRepeatDailyLeaderboardEntry {
  rank: number;
  userId: string;
  username: string;
  score: number;
  levelsCleared: number;
  livesRemaining: number;
  bestStreak: number;
  completedAt: string;
}
