import { GameMode, RoomChatMessage, RoomStatus } from './game.types.js';
import { AcademicRankTier } from './ranking.types.js';

export type LyricsConcreteCategoryId =
  | 'OPM_2000_2026'
  | 'LEGENDS_AS_QUEEN_KR'
  | 'CLASSICS_80S'
  | 'CLASSICS_90S'
  | 'VEVO_2000S_2010S'
  | 'GEN_Z_2020S'
  | 'HUGOT_LOVE_SONGS'
  | 'ROCK_BANDS';

export type LyricsCategoryId = 'ALL_RANDOM' | LyricsConcreteCategoryId;

export type LyricsDifficulty = 'EASY' | 'NORMAL' | 'HARD';
export type LyricsDifficultyFilter = 'ALL' | LyricsDifficulty;

export type LyricsSoloMode = 'CLASSIC' | 'TIME_ATTACK' | 'SURVIVAL' | 'DAILY';

export type LyricsWaveformThemeId =
  | 'NEON_PULSE'
  | 'GOLD_VINYL'
  | 'OPM_SUNSET'
  | 'CYBER_MINT'
  | 'QUEEN_ROYAL';

export interface LyricsCategoryMeta {
  id: LyricsConcreteCategoryId;
  label: string;
  shortLabel: string;
  description: string;
  gradientClass: string;
  iconKey:
    | 'mic'
    | 'crown'
    | 'disc'
    | 'radio'
    | 'headphones'
    | 'trending'
    | 'heart'
    | 'zap';
}

export interface LyricsQuestion {
  id: string;
  category: LyricsConcreteCategoryId;
  difficulty: LyricsDifficulty;
  songTitle: string;
  artist: string;
  year: number;
  eraLabel: string;
  lyricLine1: string;
  lyricLine2: string; // Must contain '____' for the missing lyric blank
  correctAnswer: string;
  distractors: [string, string, string];
}

export interface LyricsPreparedChoiceSet {
  choices: [string, string, string, string];
  correctIndex: number;
}

export interface LyricsRoomSettings {
  category: LyricsCategoryId;
  difficulty: LyricsDifficultyFilter;
  questionCount: 10 | 15 | 20;
  timePerQuestionSec: 10 | 15 | 20;
}

export type LyricsRoomPhase = 'QUESTION' | 'ROUND_RESULT';

export interface LyricsPlayerInGame {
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
  currentStreak: number;
  bestStreak: number;
  totalAnswerTimeMs: number;
  answeredCount: number;
  hasAnsweredCurrent: boolean;
  lastChoiceIndex?: number; // Revealed only in ROUND_RESULT
  lastIsCorrect?: boolean;
  lastPointsEarned?: number;
  placement?: number;
}

export interface LyricsRoundState {
  roundNumber: number;
  totalRounds: number;
  category: LyricsConcreteCategoryId;
  difficulty: LyricsDifficulty;
  eraLabel: string;
  artistHint?: string; // Shown on EASY/NORMAL; omitted on HARD/RANKED
  lyricLine1: string;
  lyricLine2: string;
  choices: [string, string, string, string];
  phase: LyricsRoomPhase;
  phaseDurationSec: number;
  phaseDeadlineUtc: number;
  serverNowUtc: number;
}

export interface LyricsPlayerRoundOutcome {
  userId: string;
  username: string;
  choiceIndex: number | null;
  choiceText: string;
  isCorrect: boolean;
  timedOut: boolean;
  answerTimeMs: number;
  pointsEarned: number;
  streakAfter: number;
  totalScore: number;
}

export interface LyricsRoundResultPayload {
  roundNumber: number;
  totalRounds: number;
  questionId: string;
  category: LyricsConcreteCategoryId;
  difficulty: LyricsDifficulty;
  songTitle: string;
  artist: string;
  year: number;
  lyricLine1: string;
  lyricLine2: string;
  choices: [string, string, string, string];
  correctIndex: number;
  correctAnswer: string;
  outcomes: LyricsPlayerRoundOutcome[];
  nextRoundStartsAtUtc?: number;
}

export interface LyricsRoomSummary {
  roomId: string;
  roomCode: string;
  gameType: 'LYRICS';
  mode: GameMode;
  status: RoomStatus;
  hostUserId: string;
  settings: LyricsRoomSettings;
  minPlayers: number;
  maxPlayers: number;
  players: LyricsPlayerInGame[];
  roundState?: LyricsRoundState;
  lastRoundResult?: LyricsRoundResultPayload;
  myChoiceIndex?: number;
  chatHistory?: RoomChatMessage[];
}

export interface LyricsDailyLeaderboardEntry {
  rank: number;
  userId: string;
  username: string;
  score: number;
  correctCount: number;
  totalQuestions: number;
  bestStreak: number;
  avgAnswerTimeMs: number;
  submittedAtUtc: number;
}

export interface LyricsShopItem {
  id: string;
  kind: 'THEME' | 'BADGE' | 'HINT_PACK';
  name: string;
  description: string;
  priceCoins: number;
  themeId?: LyricsWaveformThemeId;
  badgeText?: string;
  hintQuantity?: number;
  previewColors?: string[];
}

export const LYRICS_QUESTION_COUNTS: (10 | 15 | 20)[] = [10, 15, 20];
export const LYRICS_TIME_PRESETS: (10 | 15 | 20)[] = [10, 15, 20];
export const LYRICS_RANKED_QUESTIONS = 15 as const;
export const LYRICS_RANKED_TIME_SEC = 12 as const;
export const LYRICS_DAILY_QUESTIONS = 10 as const;
export const LYRICS_DAILY_REWARD_COINS = 200 as const;
export const LYRICS_TIME_ATTACK_SEC = 60 as const;
export const LYRICS_SURVIVAL_LIVES = 3 as const;

export const DEFAULT_LYRICS_SETTINGS: LyricsRoomSettings = {
  category: 'OPM_2000_2026',
  difficulty: 'ALL',
  questionCount: 15,
  timePerQuestionSec: 15,
};

export const LYRICS_SHOP_ITEMS: LyricsShopItem[] = [
  {
    id: 'theme_neon_pulse',
    kind: 'THEME',
    name: 'Neon Pulse',
    description: 'Signature pink, electric violet & cyan equalizer bars.',
    priceCoins: 0,
    themeId: 'NEON_PULSE',
    previewColors: ['#EC4899', '#8B5CF6', '#06B6D4'],
  },
  {
    id: 'theme_gold_vinyl',
    kind: 'THEME',
    name: 'Gold Vinyl',
    description: 'Champagne gold & warm amber studio mastering bars.',
    priceCoins: 300,
    themeId: 'GOLD_VINYL',
    previewColors: ['#F59E0B', '#FDE047', '#FB923C'],
  },
  {
    id: 'theme_opm_sunset',
    kind: 'THEME',
    name: 'OPM Sunset',
    description: 'Manila Bay crimson, coral & twilight violet spectrum.',
    priceCoins: 350,
    themeId: 'OPM_SUNSET',
    previewColors: ['#EF4444', '#F97316', '#A855F7'],
  },
  {
    id: 'theme_cyber_mint',
    kind: 'THEME',
    name: 'Cyber Mint',
    description: 'Electric emerald, teal & ice-blue synth equalizer.',
    priceCoins: 400,
    themeId: 'CYBER_MINT',
    previewColors: ['#10B981', '#14B8A6', '#38BDF8'],
  },
  {
    id: 'theme_queen_royal',
    kind: 'THEME',
    name: 'Queen Royal',
    description: 'Regal magenta, royal purple & stadium spotlight gold.',
    priceCoins: 500,
    themeId: 'QUEEN_ROYAL',
    previewColors: ['#D946EF', '#7C3AED', '#FACC15'],
  },
  {
    id: 'badge_opm_king',
    kind: 'BADGE',
    name: 'OPM King / Queen',
    description: 'Display an iconic OPM Royalty tag on your Lyrics profile.',
    priceCoins: 250,
    badgeText: 'OPM Royalty',
  },
  {
    id: 'badge_80s_legend',
    kind: 'BADGE',
    name: '80s Vinyl Legend',
    description: 'For masters of 80s & 90s timeless anthems.',
    priceCoins: 250,
    badgeText: '80s Legend',
  },
  {
    id: 'badge_vevo_sniper',
    kind: 'BADGE',
    name: 'Vevo Chart Sniper',
    description: 'Flex your billion-view international pop mastery.',
    priceCoins: 300,
    badgeText: 'Vevo Sniper',
  },
  {
    id: 'badge_queen_royalty',
    kind: 'BADGE',
    name: 'Bohemian Virtuoso',
    description: 'Tribute badge for Queen, Air Supply & Kenny Rogers fans.',
    priceCoins: 350,
    badgeText: 'Bohemian Virtuoso',
  },
  {
    id: 'hint_pack_3',
    kind: 'HINT_PACK',
    name: '50/50 Hint Pack (×3)',
    description: 'Eliminate 2 wrong lyric options in Classic or Survival.',
    priceCoins: 120,
    hintQuantity: 3,
  },
  {
    id: 'hint_pack_10',
    kind: 'HINT_PACK',
    name: '50/50 Hint Bundle (×10)',
    description: 'Best value! 10 Classic/Survival 50/50 hint tokens.',
    priceCoins: 320,
    hintQuantity: 10,
  },
];
