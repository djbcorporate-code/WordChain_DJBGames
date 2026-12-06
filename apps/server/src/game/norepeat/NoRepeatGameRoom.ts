import {
  AcademicRankTier,
  computeNoRepeatLevelScore,
  GameMode,
  getNoRepeatTimerForLevel,
  NOREPEAT_CATEGORIES,
  NOREPEAT_DEFAULT_SETTINGS,
  NOREPEAT_MAX_PLAYERS,
  NOREPEAT_MIN_PLAYERS,
  NOREPEAT_PREP_COUNTDOWN_SEC,
  NoRepeatAnswerOption,
  NoRepeatCategoryId,
  NoRepeatPhase,
  NoRepeatPlayerInGame,
  NoRepeatPlayerOutcome,
  NoRepeatPrompt,
  NoRepeatRoomSettings,
  NoRepeatRoomSummary,
  NoRepeatRoundResultPayload,
  NoRepeatRoundState,
  NoRepeatSubmitFeedbackPayload,
  pickNextNoRepeatPrompt,
  pickWeightedSystemWord,
  RoomChatMessage,
  RoomStatus,
  validateNoRepeatAnswer,
} from '@wordchain/shared';
import crypto from 'crypto';

export interface NoRepeatPhaseDurationsMs {
  countdownMs?: number;
  prepMs?: number;
  revealMs?: number;
}

export interface NoRepeatGameRoomCallbacks {
  onStateChange?: () => void;
  onCountdownTick?: (secondsLeft: number) => void;
  onPlayerLocked?: (userId: string) => void;
  onRoundEnded?: (payload: NoRepeatRoundResultPayload) => void;
  onMatchEnd?: (
    winnerId: string,
    standings: NoRepeatPlayerInGame[],
    roundHistory: NoRepeatRoundResultPayload[],
    isDraw?: boolean
  ) => void;
}

export interface NoRepeatGameRoomOptions {
  roomId?: string;
  roomCode?: string;
  mode: GameMode;
  hostUserId: string;
  settings?: Partial<NoRepeatRoomSettings>;
  phaseDurationsMs?: NoRepeatPhaseDurationsMs;
  rng?: () => number;
  callbacks?: NoRepeatGameRoomCallbacks;
}

interface LockedSubmission {
  raw: string;
  canonicalWord: string;
  rarity: NoRepeatAnswerOption['rarity'];
  responseTimeMs: number;
}

const VALID_CATEGORIES = new Set<string>([
  'ALL',
  ...NOREPEAT_CATEGORIES.map((c) => c.id),
]);

export function sanitizeNoRepeatSettings(
  current: NoRepeatRoomSettings,
  patch?: Partial<NoRepeatRoomSettings>
): NoRepeatRoomSettings {
  if (!patch) return { ...current };

  const category: NoRepeatCategoryId =
    patch.category && VALID_CATEGORIES.has(patch.category)
      ? patch.category
      : current.category;

  const initialTimerSec =
    typeof patch.initialTimerSec === 'number' && Number.isFinite(patch.initialTimerSec)
      ? Math.max(10, Math.min(30, Math.round(patch.initialTimerSec)))
      : current.initialTimerSec;

  const minTimerSec =
    typeof patch.minTimerSec === 'number' && Number.isFinite(patch.minTimerSec)
      ? Math.max(3, Math.min(initialTimerSec, Math.round(patch.minTimerSec)))
      : Math.min(initialTimerSec, current.minTimerSec);

  const startingLives =
    typeof patch.startingLives === 'number' && Number.isFinite(patch.startingLives)
      ? Math.max(2, Math.min(5, Math.round(patch.startingLives)))
      : current.startingLives;

  const maxLevels =
    typeof patch.maxLevels === 'number' && Number.isFinite(patch.maxLevels)
      ? Math.max(5, Math.min(30, Math.round(patch.maxLevels)))
      : current.maxLevels;

  return {
    category,
    initialTimerSec,
    minTimerSec,
    startingLives,
    maxLevels,
  };
}

export class NoRepeatGameRoom {
  public readonly roomId: string;
  public readonly roomCode: string;
  public readonly gameType = 'NOREPEAT' as const;
  public readonly mode: GameMode;
  public readonly minPlayers = NOREPEAT_MIN_PLAYERS;
  public readonly maxPlayers = NOREPEAT_MAX_PLAYERS;
  public readonly createdAt: number = Date.now();
  public hostUserId: string;

  public status: RoomStatus = 'WAITING';
  public settings: NoRepeatRoomSettings;
  public players: Map<string, NoRepeatPlayerInGame> = new Map();

  private currentLevel = 0;
  private phase: NoRepeatPhase = 'PROMPT';
  private phaseStartedAtUtc = 0;
  private phaseDeadlineUtc = 0;
  private currentDurationSec = NOREPEAT_DEFAULT_SETTINGS.initialTimerSec;
  private currentPrompt: NoRepeatPrompt | null = null;
  private currentSystemWord: NoRepeatAnswerOption | null = null;
  private usedPromptIds: Set<string> = new Set();

  private lockedSubmissions: Map<string, LockedSubmission> = new Map();
  private lastRoundResult?: NoRepeatRoundResultPayload;
  private roundHistory: NoRepeatRoundResultPayload[] = [];
  private chatMessages: RoomChatMessage[] = [];

  private countdownTimer: NodeJS.Timeout | null = null;
  private phaseTimer: NodeJS.Timeout | null = null;
  private botTimers: NodeJS.Timeout[] = [];

  private readonly countdownMs: number;
  private readonly prepMs: number;
  private readonly revealMs: number;
  private readonly rng: () => number;
  private callbacks: NoRepeatGameRoomCallbacks;

  constructor(options: NoRepeatGameRoomOptions) {
    this.roomId = options.roomId || crypto.randomUUID();
    this.roomCode = options.roomCode || this.generateRoomCode();
    this.mode = options.mode;
    this.hostUserId = options.hostUserId;
    this.settings = sanitizeNoRepeatSettings(NOREPEAT_DEFAULT_SETTINGS, options.settings);
    this.countdownMs = options.phaseDurationsMs?.countdownMs ?? 3000;
    this.prepMs = options.phaseDurationsMs?.prepMs ?? NOREPEAT_PREP_COUNTDOWN_SEC * 1000;
    this.revealMs = options.phaseDurationsMs?.revealMs ?? 3500;
    this.rng = options.rng ?? Math.random;
    this.callbacks = options.callbacks || {};
  }

  public setCallbacks(callbacks: NoRepeatGameRoomCallbacks): void {
    this.callbacks = callbacks;
  }

  private generateRoomCode(): string {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let code = '';
    for (let i = 0; i < 6; i++) {
      code += chars[Math.floor(Math.random() * chars.length)];
    }
    return code;
  }

  public addPlayer(input: {
    userId: string;
    username: string;
    avatarId: string;
    tier?: AcademicRankTier;
    division?: number;
    isReady?: boolean;
  }): boolean {
    const existing = this.players.get(input.userId);
    if (existing) {
      existing.username = input.username;
      existing.avatarId = input.avatarId;
      existing.isDisconnected = false;
      existing.disconnectedAt = undefined;
      return true;
    }

    if (this.status !== 'WAITING') return false;
    if (this.players.size >= this.maxPlayers) return false;

    this.players.set(input.userId, {
      userId: input.userId,
      username: input.username,
      avatarId: input.avatarId,
      tier: input.tier || 'NURSERY',
      division: input.division || 3,
      lives: this.settings.startingLives,
      maxLives: this.settings.startingLives,
      score: 0,
      streak: 0,
      bestStreak: 0,
      levelsSurvived: 0,
      totalAnswerTimeMs: 0,
      answeredCount: 0,
      isAlive: true,
      isReady:
        this.mode !== 'PRIVATE'
          ? true
          : input.isReady ?? input.userId === this.hostUserId,
      hasLockedAnswer: false,
      isDisconnected: false,
    });

    return true;
  }

  public removePlayer(userId: string): {
    wasHost?: boolean;
    newHostId?: string;
    shouldClose: boolean;
  } {
    const wasHost = this.hostUserId === userId;
    const target = this.players.get(userId);
    if (!target) {
      return { wasHost, shouldClose: this.players.size === 0 };
    }

    this.players.delete(userId);
    this.lockedSubmissions.delete(userId);

    const remainingHumans = Array.from(this.players.values()).filter(
      (p) => !p.userId.startsWith('guest-bot-')
    );

    if (this.players.size === 0 || remainingHumans.length === 0) {
      this.cleanup();
      return { wasHost, shouldClose: true };
    }

    let newHostId: string | undefined;
    if (wasHost) {
      const nextHost = remainingHumans[0];
      if (nextHost) {
        this.hostUserId = nextHost.userId;
        newHostId = nextHost.userId;
        if (this.status === 'WAITING') {
          nextHost.isReady = true;
        }
      }
    }

    if (this.status === 'COUNTDOWN' && this.players.size < this.minPlayers) {
      this.clearTimers();
      this.status = 'WAITING';
      this.callbacks.onStateChange?.();
      return { wasHost, newHostId, shouldClose: false };
    }

    if (this.status === 'IN_PROGRESS') {
      const alivePlayers = Array.from(this.players.values()).filter((p) => p.isAlive);
      if (alivePlayers.length <= 1) {
        this.finishMatch();
        return { wasHost, newHostId, shouldClose: false };
      }

      if (this.phase === 'PROMPT' && this.haveAllAliveLocked()) {
        this.resolvePromptPhase();
        return { wasHost, newHostId, shouldClose: false };
      }
    }

    this.callbacks.onStateChange?.();
    return { wasHost, newHostId, shouldClose: false };
  }

  public kickPlayer(
    requesterId: string,
    targetUserId: string
  ): { success: boolean; error?: string; kickedPlayer?: NoRepeatPlayerInGame } {
    if (this.mode !== 'PRIVATE' || this.status !== 'WAITING') {
      return { success: false, error: 'Kicking is only allowed in waiting private rooms.' };
    }
    if (this.hostUserId !== requesterId) {
      return { success: false, error: 'Only the host can kick players.' };
    }
    if (requesterId === targetUserId) {
      return { success: false, error: 'You cannot kick yourself.' };
    }
    const target = this.players.get(targetUserId);
    if (!target) {
      return { success: false, error: 'Player not found.' };
    }
    this.players.delete(targetUserId);
    this.callbacks.onStateChange?.();
    return { success: true, kickedPlayer: target };
  }

  public setPlayerReady(userId: string, isReady: boolean): boolean {
    if (this.status !== 'WAITING') return false;
    const player = this.players.get(userId);
    if (!player) return false;
    player.isReady = isReady;
    return true;
  }

  public updateSettings(
    requesterId: string,
    patch: Partial<NoRepeatRoomSettings>
  ): { ok: boolean; error?: string } {
    if (this.hostUserId !== requesterId) {
      return { ok: false, error: 'Only the lobby host can update rules.' };
    }
    if (this.status !== 'WAITING') {
      return { ok: false, error: 'Settings can only be changed while waiting in the lobby.' };
    }

    this.settings = sanitizeNoRepeatSettings(this.settings, patch);
    for (const player of this.players.values()) {
      player.lives = this.settings.startingLives;
      player.maxLives = this.settings.startingLives;
    }
    this.callbacks.onStateChange?.();
    return { ok: true };
  }

  public handleDisconnect(userId: string): void {
    const player = this.players.get(userId);
    if (!player) return;
    player.isDisconnected = true;
    player.disconnectedAt = Date.now();
    this.callbacks.onStateChange?.();
  }

  public handleReconnect(userId: string): boolean {
    const player = this.players.get(userId);
    if (!player) return false;
    player.isDisconnected = false;
    player.disconnectedAt = undefined;
    this.callbacks.onStateChange?.();
    return true;
  }

  public addChatMessage(msg: RoomChatMessage): void {
    this.chatMessages.push(msg);
    if (this.chatMessages.length > 100) {
      this.chatMessages = this.chatMessages.slice(-100);
    }
  }

  public getChatHistory(): RoomChatMessage[] {
    return [...this.chatMessages];
  }

  public canStart(): { ok: boolean; reason?: string } {
    if (this.status !== 'WAITING') {
      return { ok: false, reason: 'Room is not in waiting state.' };
    }
    if (this.players.size < this.minPlayers) {
      return { ok: false, reason: `Need at least ${this.minPlayers} players to start.` };
    }
    if (this.mode === 'PRIVATE') {
      const allReady = Array.from(this.players.values()).every((p) => p.isReady);
      if (!allReady) {
        return { ok: false, reason: 'All players must be ready before starting.' };
      }
    }
    return { ok: true };
  }

  public startMatch(): void {
    if (this.status !== 'WAITING') return;
    this.clearTimers();

    this.status = 'COUNTDOWN';
    this.currentLevel = 0;
    this.lastRoundResult = undefined;
    this.roundHistory = [];
    this.usedPromptIds.clear();
    this.lockedSubmissions.clear();

    for (const player of this.players.values()) {
      player.lives = this.settings.startingLives;
      player.maxLives = this.settings.startingLives;
      player.score = 0;
      player.streak = 0;
      player.bestStreak = 0;
      player.levelsSurvived = 0;
      player.totalAnswerTimeMs = 0;
      player.answeredCount = 0;
      player.isAlive = true;
      player.hasLockedAnswer = false;
      player.placement = undefined;
    }

    let secondsLeft = Math.max(1, Math.ceil(this.countdownMs / 1000));
    this.callbacks.onStateChange?.();
    this.callbacks.onCountdownTick?.(secondsLeft);

    if (this.countdownMs <= 0) {
      this.beginNextLevel();
      return;
    }

    this.countdownTimer = setInterval(() => {
      secondsLeft -= 1;
      if (secondsLeft <= 0) {
        if (this.countdownTimer) {
          clearInterval(this.countdownTimer);
          this.countdownTimer = null;
        }
        this.beginNextLevel();
      } else {
        this.callbacks.onCountdownTick?.(secondsLeft);
      }
    }, 1000);
  }

  private beginNextLevel(): void {
    this.clearPhaseTimers();
    this.status = 'IN_PROGRESS';
    this.currentLevel += 1;
    this.lockedSubmissions.clear();

    for (const player of this.players.values()) {
      player.hasLockedAnswer = false;
    }

    const prompt = pickNextNoRepeatPrompt(
      this.settings.category,
      this.usedPromptIds,
      this.rng
    );
    const systemWord = pickWeightedSystemWord(prompt, this.rng);
    const durationSec = getNoRepeatTimerForLevel(
      this.currentLevel,
      this.settings.initialTimerSec,
      this.settings.minTimerSec
    );

    this.currentPrompt = prompt;
    this.currentSystemWord = systemWord;
    this.currentDurationSec = durationSec;

    if (this.prepMs > 0) {
      this.phase = 'PREP';
      this.phaseStartedAtUtc = Date.now();
      this.phaseDeadlineUtc = this.phaseStartedAtUtc + this.prepMs;
      this.callbacks.onStateChange?.();

      this.phaseTimer = setTimeout(() => {
        this.openPromptTyping();
      }, this.prepMs);
      return;
    }

    this.openPromptTyping();
  }

  private openPromptTyping(): void {
    if (this.status !== 'IN_PROGRESS' || !this.currentPrompt) return;
    this.clearPhaseTimers();
    this.phase = 'PROMPT';
    this.phaseStartedAtUtc = Date.now();
    this.phaseDeadlineUtc = this.phaseStartedAtUtc + this.currentDurationSec * 1000;

    this.callbacks.onStateChange?.();
    this.scheduleBotAnswers(this.currentPrompt, this.currentDurationSec);

    this.phaseTimer = setTimeout(() => {
      this.resolvePromptPhase();
    }, this.currentDurationSec * 1000);
  }

  private scheduleBotAnswers(prompt: NoRepeatPrompt, durationSec: number): void {
    const aliveBots = Array.from(this.players.values()).filter(
      (p) => p.isAlive && p.userId.startsWith('guest-bot-')
    );
    if (aliveBots.length === 0) return;

    const maxDelayMs = Math.max(1200, durationSec * 1000 - 900);
    for (const bot of aliveBots) {
      const delayMs = Math.min(
        maxDelayMs,
        Math.round(1400 + this.rng() * Math.max(800, maxDelayMs - 1400))
      );
      const timer = setTimeout(() => {
        if (this.status !== 'IN_PROGRESS' || this.phase !== 'PROMPT') return;
        if (!bot.isAlive || bot.hasLockedAnswer) return;
        // 6% chance bot panics and times out on fast levels (<= 7s)
        if (durationSec <= 7 && this.rng() < 0.06) return;

        // Bots pick somewhat realistic human answers (slight preference for common/medium)
        const chosen = pickWeightedSystemWord(prompt, this.rng);
        this.submitAnswer(bot.userId, chosen.word);
      }, delayMs);
      this.botTimers.push(timer);
    }
  }

  public submitAnswer(userId: string, rawInput: string): NoRepeatSubmitFeedbackPayload {
    const submittedRaw = (rawInput || '').trim();
    if (this.status === 'IN_PROGRESS' && this.phase === 'PREP') {
      return {
        accepted: false,
        submittedRaw,
        reason: 'Get ready! Typing unlocks after the 3-second countdown.',
      };
    }

    if (this.status !== 'IN_PROGRESS' || this.phase !== 'PROMPT' || !this.currentPrompt) {
      return {
        accepted: false,
        submittedRaw,
        reason: 'Round is not accepting answers right now.',
      };
    }

    const player = this.players.get(userId);
    if (!player || !player.isAlive) {
      return {
        accepted: false,
        submittedRaw,
        reason: 'Eliminated players are spectating.',
      };
    }

    if (player.hasLockedAnswer) {
      return {
        accepted: false,
        submittedRaw,
        reason: 'Answer already locked for this level.',
      };
    }

    const validation = validateNoRepeatAnswer(this.currentPrompt, submittedRaw);
    if (!validation.valid || !validation.canonicalWord || !validation.rarity) {
      return {
        accepted: false,
        submittedRaw,
        reason:
          validation.reason === 'EMPTY'
            ? 'Type an answer before submitting.'
            : `"${submittedRaw}" doesn't match this hint — try another word!`,
      };
    }

    const now = Date.now();
    const responseTimeMs = Math.max(100, now - this.phaseStartedAtUtc);

    this.lockedSubmissions.set(userId, {
      raw: submittedRaw,
      canonicalWord: validation.canonicalWord,
      rarity: validation.rarity,
      responseTimeMs,
    });
    player.hasLockedAnswer = true;

    this.callbacks.onPlayerLocked?.(userId);
    this.callbacks.onStateChange?.();

    if (this.haveAllAliveLocked()) {
      this.resolvePromptPhase();
    }

    return {
      accepted: true,
      matchedCanonical: validation.canonicalWord,
      rarity: validation.rarity,
      submittedRaw,
    };
  }

  private haveAllAliveLocked(): boolean {
    const alive = Array.from(this.players.values()).filter((p) => p.isAlive);
    return alive.length > 0 && alive.every((p) => p.hasLockedAnswer);
  }

  private resolvePromptPhase(): void {
    if (this.status !== 'IN_PROGRESS' || this.phase !== 'PROMPT') return;
    if (!this.currentPrompt || !this.currentSystemWord) return;

    this.clearPhaseTimers();
    this.phase = 'REVEAL';
    this.phaseStartedAtUtc = Date.now();
    this.phaseDeadlineUtc = this.phaseStartedAtUtc + this.revealMs;

    const systemWord = this.currentSystemWord.word;
    const systemWordLower = systemWord.toLowerCase();
    const outcomes: NoRepeatPlayerOutcome[] = [];

    for (const player of this.players.values()) {
      if (!player.isAlive) {
        outcomes.push({
          userId: player.userId,
          username: player.username,
          submittedRaw: null,
          matchedCanonical: null,
          rarity: null,
          status: 'ELIMINATED',
          lostLife: false,
          livesAfter: 0,
          pointsAwarded: 0,
          totalScore: player.score,
          responseTimeMs: null,
        });
        continue;
      }

      const submission = this.lockedSubmissions.get(player.userId);
      if (!submission) {
        player.lives = Math.max(0, player.lives - 1);
        player.streak = 0;
        if (player.lives === 0) {
          player.isAlive = false;
        }
        outcomes.push({
          userId: player.userId,
          username: player.username,
          submittedRaw: null,
          matchedCanonical: null,
          rarity: null,
          status: 'TIMEOUT',
          lostLife: true,
          livesAfter: player.lives,
          pointsAwarded: 0,
          totalScore: player.score,
          responseTimeMs: null,
        });
        continue;
      }

      player.answeredCount += 1;
      player.totalAnswerTimeMs += submission.responseTimeMs;

      const isRepeated = submission.canonicalWord.toLowerCase() === systemWordLower;
      if (isRepeated) {
        player.lives = Math.max(0, player.lives - 1);
        player.streak = 0;
        if (player.lives === 0) {
          player.isAlive = false;
        }
        outcomes.push({
          userId: player.userId,
          username: player.username,
          submittedRaw: submission.raw,
          matchedCanonical: submission.canonicalWord,
          rarity: submission.rarity,
          status: 'REPEATED',
          lostLife: true,
          livesAfter: player.lives,
          pointsAwarded: 0,
          totalScore: player.score,
          responseTimeMs: submission.responseTimeMs,
        });
      } else {
        player.streak += 1;
        if (player.streak > player.bestStreak) {
          player.bestStreak = player.streak;
        }
        player.levelsSurvived += 1;

        const remainingSec = Math.max(
          0,
          this.currentDurationSec - submission.responseTimeMs / 1000
        );
        const pointsAwarded = computeNoRepeatLevelScore({
          level: this.currentLevel,
          remainingSec,
          durationSec: this.currentDurationSec,
          streak: player.streak,
          rarity: submission.rarity,
        });
        player.score += pointsAwarded;

        outcomes.push({
          userId: player.userId,
          username: player.username,
          submittedRaw: submission.raw,
          matchedCanonical: submission.canonicalWord,
          rarity: submission.rarity,
          status: 'SAFE',
          lostLife: false,
          livesAfter: player.lives,
          pointsAwarded,
          totalScore: player.score,
          responseTimeMs: submission.responseTimeMs,
        });
      }
    }

    const aliveCount = Array.from(this.players.values()).filter((p) => p.isAlive).length;

    const payload: NoRepeatRoundResultPayload = {
      level: this.currentLevel,
      promptId: this.currentPrompt.id,
      category: this.currentPrompt.category,
      promptText: this.currentPrompt.prompt,
      systemWord,
      systemWordRarity: this.currentSystemWord.rarity,
      allValidAnswers: this.currentPrompt.answers.map((a) => ({
        word: a.word,
        rarity: a.rarity,
      })),
      outcomes,
      aliveCount,
      nextLevelDelayMs: this.revealMs,
    };

    this.lastRoundResult = payload;
    this.roundHistory.push(payload);

    this.callbacks.onRoundEnded?.(payload);
    this.callbacks.onStateChange?.();

    const shouldEnd = aliveCount <= 1 || this.currentLevel >= this.settings.maxLevels;
    this.phaseTimer = setTimeout(() => {
      if (shouldEnd) {
        this.finishMatch();
      } else {
        this.beginNextLevel();
      }
    }, this.revealMs);
  }

  private finishMatch(): void {
    if (this.status === 'FINISHED') return;
    this.clearTimers();
    this.status = 'FINISHED';
    this.phase = 'FINISHED';

    const standings = Array.from(this.players.values()).sort((a, b) => {
      if (a.isAlive !== b.isAlive) return a.isAlive ? -1 : 1;
      if (b.lives !== a.lives) return b.lives - a.lives;
      if (b.levelsSurvived !== a.levelsSurvived) return b.levelsSurvived - a.levelsSurvived;
      if (b.score !== a.score) return b.score - a.score;
      const avgA = a.answeredCount > 0 ? a.totalAnswerTimeMs / a.answeredCount : Number.MAX_SAFE_INTEGER;
      const avgB = b.answeredCount > 0 ? b.totalAnswerTimeMs / b.answeredCount : Number.MAX_SAFE_INTEGER;
      return avgA - avgB;
    });

    standings.forEach((p, idx) => {
      p.placement = idx + 1;
    });

    const winner = standings[0];
    const second = standings[1];
    const isDraw = Boolean(
      winner &&
        second &&
        winner.isAlive === second.isAlive &&
        winner.lives === second.lives &&
        winner.levelsSurvived === second.levelsSurvived &&
        winner.score === second.score
    );

    this.callbacks.onStateChange?.();
    if (winner) {
      this.callbacks.onMatchEnd?.(winner.userId, standings, [...this.roundHistory], isDraw);
    }
  }

  public resetToLobby(): boolean {
    if (this.status === 'WAITING') return false;
    this.resetForRematch();
    return true;
  }

  public resetForRematch(): void {
    this.clearTimers();
    this.status = 'WAITING';
    this.currentLevel = 0;
    this.phase = 'PROMPT';
    this.currentPrompt = null;
    this.currentSystemWord = null;
    this.lastRoundResult = undefined;
    this.roundHistory = [];
    this.lockedSubmissions.clear();

    for (const player of this.players.values()) {
      player.lives = this.settings.startingLives;
      player.maxLives = this.settings.startingLives;
      player.score = 0;
      player.streak = 0;
      player.bestStreak = 0;
      player.levelsSurvived = 0;
      player.totalAnswerTimeMs = 0;
      player.answeredCount = 0;
      player.isAlive = true;
      player.hasLockedAnswer = false;
      player.placement = undefined;
      player.isReady = player.userId === this.hostUserId;
    }

    this.callbacks.onStateChange?.();
  }

  public getSummary(): NoRepeatRoomSummary {
    let roundState: NoRepeatRoundState | undefined;
    if ((this.status === 'IN_PROGRESS' || this.status === 'FINISHED') && this.currentPrompt) {
      roundState = {
        level: this.currentLevel,
        maxLevels: this.settings.maxLevels,
        promptId: this.currentPrompt.id,
        category: this.currentPrompt.category,
        promptText: this.currentPrompt.prompt,
        durationSec: this.currentDurationSec,
        prepDurationSec: Math.round(this.prepMs / 1000),
        phase: this.phase,
        phaseStartedAtUtc: this.phaseStartedAtUtc,
        phaseDeadlineUtc: this.phaseDeadlineUtc,
        serverNowUtc: Date.now(),
        totalValidAnswers: this.currentPrompt.answers.length,
      };
    }

    return {
      roomId: this.roomId,
      roomCode: this.roomCode,
      gameType: 'NOREPEAT',
      mode: this.mode,
      status: this.status,
      hostUserId: this.hostUserId,
      minPlayers: this.minPlayers,
      maxPlayers: this.maxPlayers,
      settings: { ...this.settings },
      players: Array.from(this.players.values()).map((p) => ({ ...p })),
      roundState,
      lastRoundResult: this.lastRoundResult,
      roundHistory: [...this.roundHistory],
      chatHistory: this.getChatHistory(),
    };
  }

  public getCurrentSystemWordForTest(): string | null {
    return this.currentSystemWord?.word ?? null;
  }

  public getCurrentPromptForTest(): NoRepeatPrompt | null {
    return this.currentPrompt;
  }

  private clearPhaseTimers(): void {
    if (this.phaseTimer) {
      clearTimeout(this.phaseTimer);
      this.phaseTimer = null;
    }
    for (const timer of this.botTimers) {
      clearTimeout(timer);
    }
    this.botTimers = [];
  }

  private clearTimers(): void {
    if (this.countdownTimer) {
      clearInterval(this.countdownTimer);
      this.countdownTimer = null;
    }
    this.clearPhaseTimers();
  }

  public cleanup(): void {
    this.clearTimers();
  }
}
