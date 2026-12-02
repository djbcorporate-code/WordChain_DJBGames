import { GameMode, RoomChatMessage, RoomStatus } from './game.types.js';
import { AcademicRankTier } from './ranking.types.js';

export type TriviaDifficultyTier = 'EASY' | 'MEDIUM' | 'HARD';
export type TriviaDifficultyFilter = 'ALL' | TriviaDifficultyTier;

export type TriviaConcreteCategoryId =
  | 'PH_GENERAL_TERMS'
  | 'NBA'
  | 'PBA'
  | 'GEOGRAPHY'
  | 'PH_LAW'
  | 'PBB_2018_2026'
  | 'BRANDS'
  | 'PH_HISTORY'
  | 'PH_SHOWBIZ_OPM'
  | 'PH_FOOD_LIFESTYLE'
  | 'SCIENCE_TECH_AI'
  | 'GAMING_ESPORTS_ANIME'
  | 'MOVIES_KDRAMA_POP'
  | 'PH_SPORTS_BEYOND_PBA'
  | 'PH_POLITICS_ECON'
  | 'WORLD_HISTORY_MYTH_LIT'
  | 'CARS_AVIATION_ENG'
  | 'ANIMALS_NATURE'
  | 'HEALTH_MEDICINE'
  | 'WORLD_MUSIC'
  | 'RELIGION_CULTURE'
  | 'BUSINESS_FINANCE'
  | 'MCU';

export type TriviaCategoryId = 'MIXED' | TriviaConcreteCategoryId;

export type TriviaPhase =
  | 'WAITING'
  | 'COUNTDOWN'
  | 'WAGERING'
  | 'ANSWERING'
  | 'ROUND_RESULT'
  | 'FINISHED';

export type TriviaMatchType = 'EXACT' | 'ALIAS' | 'FUZZY' | 'NONE';

export interface TriviaCategoryMeta {
  id: TriviaConcreteCategoryId;
  label: string;
  shortCode: string;
  description: string;
  accent: string;
}

export interface TriviaQuestion {
  id: string;
  category: TriviaConcreteCategoryId;
  difficulty: TriviaDifficultyTier;
  themeClue: string;
  prompt: string;
  canonicalAnswer: string;
  acceptedAnswers: string[];
  explanation: string;
}

export interface TriviaSettings {
  category: TriviaCategoryId;
  difficulty: TriviaDifficultyFilter;
  wagerSec: number;
  answerSec: number;
}

export interface TriviaChipUsage {
  roundNumber: number;
  wager: number;
  correct: boolean;
  pointsEarned: number;
}

export interface TriviaPlayerInGame {
  userId: string;
  username: string;
  avatarId: string;
  tier: AcademicRankTier;
  division: number;
  isReady: boolean;
  isDisconnected: boolean;
  disconnectedAt?: number;
  score: number;
  correctCount: number;
  totalAnswerTimeMs: number;
  availableWagers: number[];
  chipHistory: TriviaChipUsage[];
  hasWagered: boolean;
  hasAnswered: boolean;
  passedThisRound: boolean;
  /** Revealed only during ROUND_RESULT / FINISHED (or for self via summary fields) */
  currentWager?: number;
  lastSubmittedAnswer?: string;
  lastAnswerCorrect?: boolean;
  lastPointsEarned?: number;
  placement?: number;
}

export interface TriviaRoundSubmissionReveal {
  userId: string;
  username: string;
  avatarId: string;
  wager: number;
  autoWagered: boolean;
  submittedAnswer: string;
  passed: boolean;
  timedOut: boolean;
  isCorrect: boolean;
  matchType: TriviaMatchType;
  pointsEarned: number;
  answerTimeMs: number;
  totalScore: number;
}

export interface TriviaRoundState {
  roundNumber: number;
  totalRounds: number;
  phase: TriviaPhase;
  category: TriviaConcreteCategoryId;
  categoryLabel: string;
  difficulty: TriviaDifficultyTier;
  themeClue: string;
  /** Revealed strictly once phase reaches ANSWERING, ROUND_RESULT, or FINISHED */
  prompt?: string;
  /** Revealed strictly once phase reaches ROUND_RESULT or FINISHED */
  canonicalAnswer?: string;
  explanation?: string;
  phaseDurationSec: number;
  phaseDeadlineUtc: number;
  serverNowUtc: number;
}

export interface TriviaRoundResultPayload {
  roundNumber: number;
  totalRounds: number;
  category: TriviaConcreteCategoryId;
  categoryLabel: string;
  difficulty: TriviaDifficultyTier;
  themeClue: string;
  prompt: string;
  canonicalAnswer: string;
  explanation: string;
  submissions: TriviaRoundSubmissionReveal[];
  standings: TriviaPlayerInGame[];
}

export interface TriviaRoomSummary {
  roomId: string;
  roomCode: string;
  gameType: 'TRIVIA';
  mode: GameMode;
  settings: TriviaSettings;
  status: RoomStatus;
  hostUserId: string;
  minPlayers: number;
  maxPlayers: number;
  players: TriviaPlayerInGame[];
  roundState?: TriviaRoundState;
  lastRoundResult?: TriviaRoundResultPayload;
  /** Recipient-specific private round state (never leaks opponents' wagers/answers) */
  myWager?: number;
  mySubmittedAnswer?: string;
  myPassed?: boolean;
  chatHistory?: RoomChatMessage[];
}

export const TRIVIA_TOTAL_ROUNDS = 10;
export const TRIVIA_MAX_SCORE = 55;
export const TRIVIA_ALL_WAGERS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10] as const;
export const TRIVIA_MIN_PLAYERS = 2;
export const TRIVIA_MAX_PLAYERS = 8;
export const TRIVIA_DEFAULT_WAGER_SEC = 12;
export const TRIVIA_DEFAULT_ANSWER_SEC = 25;
export const TRIVIA_ROUND_RESULT_DELAY_MS = 6500;
export const TRIVIA_WAGER_PRESETS = [10, 12, 15] as const;
export const TRIVIA_ANSWER_PRESETS = [15, 25, 35, 45] as const;

export const DEFAULT_TRIVIA_SETTINGS: TriviaSettings = {
  category: 'MIXED',
  difficulty: 'ALL',
  wagerSec: TRIVIA_DEFAULT_WAGER_SEC,
  answerSec: TRIVIA_DEFAULT_ANSWER_SEC,
};
