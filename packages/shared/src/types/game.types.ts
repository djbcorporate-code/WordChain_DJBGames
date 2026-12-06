import { AcademicRankTier } from './ranking.types.js';

export type RankedGameType = 'WORDCHAIN' | 'MATHRACE' | 'CHESS' | 'TRIVIA' | 'LYRICS' | 'NOREPEAT';
export type GameType = RankedGameType | 'IMPOSTOR';

export type GameMode = 'CASUAL' | 'RANKED' | 'PRIVATE';

export type GameLanguage = 'ENGLISH' | 'TAGALOG' | 'BISAYA' | 'MIXED';

export type RoomStatus = 'WAITING' | 'COUNTDOWN' | 'IN_PROGRESS' | 'FINISHED' | 'ABORTED';

export type WordRejectionReason =
  | 'NOT_IN_DICTIONARY'
  | 'ALREADY_USED'
  | 'INVALID_PREFIX'
  | 'TOO_SHORT'
  | 'TOO_LONG'
  | 'NOT_YOUR_TURN'
  | 'RATE_LIMITED'
  | 'GAME_NOT_ACTIVE';

export type SkillType = 'CHANGE_LETTER' | 'DISABLE_SKILLS' | 'PASS_TURN' | 'BURDEN_3_LETTER';

export interface PlayerSkillState {
  changeLetterLastUsedUtc: number;
  changeLetterCooldownSec: number;
  disableSkillsUsesLeft: number;
  disableSkillsMaxUses: number;
  passTurnLastUsedUtc: number;
  passTurnCooldownSec: number;
  burden3LetterLastUsedUtc: number;
  burden3LetterCooldownSec: number;
}

export interface SkillActivationPayload {
  skillId: SkillType;
  casterUserId: string;
  casterUsername: string;
  targetUserId?: string;
  targetUsername?: string;
  newRequiredLetter?: string;
  simplified?: boolean;
  silenceEndsAtUtc?: number;
  silenceDurationSec?: number;
}

export interface PlayerInGame {
  userId: string;
  username: string;
  avatarId: string;
  tier: AcademicRankTier;
  division: number;
  isAlive: boolean;
  isReady: boolean;
  lives?: number; // 3 lives per match
  placement?: number;
  wordsSubmitted: number;
  isDisconnected: boolean;
  disconnectedAt?: number;
  skills?: PlayerSkillState;
}

export interface GameTurnState {
  roundNumber: number;
  activeUserId: string;
  requiredLetter: string;
  turnDurationSec: number;
  turnDeadlineUtc: number; // Server epoch ms
  serverNowUtc: number;
}

export interface RoomChatMessage {
  id: string;
  roomId: string;
  userId: string;
  username: string;
  avatarId?: string;
  text: string;
  timestamp: number;
  isSystem?: boolean;
}

export interface GameRoomSummary {
  roomId: string;
  roomCode: string;
  gameType?: GameType;
  mode: GameMode;
  language?: GameLanguage;
  status: RoomStatus;
  hostUserId: string;
  players: PlayerInGame[];
  currentWord: string;
  requiredLetter: string;
  turnState?: GameTurnState;
  spectatorsCount: number;
  historyWords: string[];
  skillsDisabledUntilUtc?: number;
  pendingCurseUserId?: string;
  chatHistory?: RoomChatMessage[];
}
