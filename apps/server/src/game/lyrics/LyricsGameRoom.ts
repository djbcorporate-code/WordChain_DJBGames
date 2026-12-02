import {
  AcademicRankTier,
  buildLyricsChoices,
  calculateLyricsRoundPoints,
  DEFAULT_LYRICS_SETTINGS,
  drawLyricsDeck,
  GameMode,
  LYRICS_CATEGORIES,
  LYRICS_QUESTION_COUNTS,
  LYRICS_RANKED_QUESTIONS,
  LYRICS_RANKED_TIME_SEC,
  LYRICS_TIME_PRESETS,
  LyricsCategoryId,
  LyricsDifficultyFilter,
  LyricsPlayerInGame,
  LyricsPlayerRoundOutcome,
  LyricsPreparedChoiceSet,
  LyricsQuestion,
  LyricsRoomPhase,
  LyricsRoomSettings,
  LyricsRoomSummary,
  LyricsRoundResultPayload,
  LyricsRoundState,
  RoomChatMessage,
  RoomStatus,
} from '@wordchain/shared';
import crypto from 'crypto';

export interface LyricsGameRoomCallbacks {
  onStateChange?: () => void;
  onCountdownTick?: (payload: { remainingSec: number }) => void;
  onPlayerAnswered?: (payload: { userId: string }) => void;
  onRoundEnded?: (payload: LyricsRoundResultPayload) => void;
  onMatchEnded?: (payload: {
    winnerId: string;
    isDraw?: boolean;
    standings: LyricsPlayerInGame[];
  }) => void;
}

export interface LyricsGameRoomOptions {
  roomId?: string;
  roomCode?: string;
  mode: GameMode;
  hostUserId: string;
  settings?: Partial<LyricsRoomSettings>;
  maxPlayers?: number;
  resultDelayMs?: number;
  countdownSec?: number;
  callbacks?: LyricsGameRoomCallbacks;
}

interface SecretChoiceRecord {
  choiceIndex: number;
  answerTimeMs: number;
}

const TIER_BOT_ACCURACY: Record<AcademicRankTier, number> = {
  NURSERY: 0.48,
  KINDER: 0.52,
  GRADER: 0.56,
  HIGH_SCHOOL: 0.60,
  UNDERGRAD: 0.65,
  CUM_LAUDE: 0.70,
  MAGNA_CUM_LAUDE: 0.74,
  SUMMA_CUM_LAUDE: 0.78,
  MASTERAL: 0.82,
  DOCTORATE: 0.85,
  SCIENTIST: 0.89,
};

const VALID_CATEGORIES = new Set<string>(['ALL_RANDOM', ...LYRICS_CATEGORIES.map((c) => c.id)]);

function generateLyricsRoomCode(): string {
  const digits = Math.floor(100 + Math.random() * 900);
  return `LYR${digits}`;
}

export class LyricsGameRoom {
  public readonly roomId: string;
  public readonly roomCode: string;
  public readonly gameType = 'LYRICS' as const;
  public readonly mode: GameMode;
  public readonly createdAt: number = Date.now();
  public hostUserId: string;
  public settings: LyricsRoomSettings;

  public status: RoomStatus = 'WAITING';
  public phase: LyricsRoomPhase = 'QUESTION';
  public players: Map<string, LyricsPlayerInGame> = new Map();
  public roundNumber: number = 0;
  public readonly minPlayers: number = 2;
  public readonly maxPlayers: number;
  private readonly resultDelayMs: number;
  private readonly countdownSec: number;

  private deck: LyricsQuestion[] = [];
  private usedQuestionIds: Set<string> = new Set();
  private currentQuestion: LyricsQuestion | null = null;
  private currentChoiceSet: LyricsPreparedChoiceSet | null = null;
  private roundAnswers: Map<string, SecretChoiceRecord> = new Map();
  private questionPhaseStartMs: number = 0;
  private phaseDeadlineUtc: number = 0;
  private lastRoundResult?: LyricsRoundResultPayload;

  private chatHistory: RoomChatMessage[] = [];
  private phaseTimeout: ReturnType<typeof setTimeout> | null = null;
  private countdownTimer: ReturnType<typeof setInterval> | null = null;
  private nextRoundTimeout: ReturnType<typeof setTimeout> | null = null;
  private botTimeouts: Set<ReturnType<typeof setTimeout>> = new Set();
  private callbacks: LyricsGameRoomCallbacks;

  constructor(options: LyricsGameRoomOptions) {
    this.roomId = options.roomId || crypto.randomUUID();
    this.roomCode = (options.roomCode || generateLyricsRoomCode()).toUpperCase();
    this.mode = options.mode;
    this.hostUserId = options.hostUserId;
    this.maxPlayers = Math.max(2, Math.min(8, options.maxPlayers ?? 8));
    this.resultDelayMs = options.resultDelayMs ?? 3200;
    this.countdownSec = options.countdownSec ?? 3;
    this.callbacks = options.callbacks || {};

    if (options.mode === 'RANKED') {
      this.settings = {
        category: 'ALL_RANDOM',
        difficulty: 'ALL',
        questionCount: LYRICS_RANKED_QUESTIONS,
        timePerQuestionSec: 15, // Overridden to 12s during ranked round clock
      };
    } else {
      this.settings = {
        ...DEFAULT_LYRICS_SETTINGS,
        ...options.settings,
      };
    }
  }

  public setCallbacks(callbacks: LyricsGameRoomCallbacks): void {
    this.callbacks = callbacks;
  }

  public startCountdown(): boolean {
    return this.startWithCountdown();
  }

  public get totalRounds(): number {
    return this.mode === 'RANKED' ? LYRICS_RANKED_QUESTIONS : this.settings.questionCount;
  }

  private get effectiveTimeSec(): number {
    return this.mode === 'RANKED' ? LYRICS_RANKED_TIME_SEC : this.settings.timePerQuestionSec;
  }

  public addPlayer(player: {
    userId: string;
    username: string;
    avatarId: string;
    tier: AcademicRankTier;
    division: number;
    isReady?: boolean;
  }): boolean {
    if (this.status !== 'WAITING') return false;
    if (this.players.has(player.userId)) return true;
    if (this.players.size >= this.maxPlayers) return false;

    const isHost = player.userId === this.hostUserId;
    const isBot = player.userId.startsWith('guest-bot-');

    this.players.set(player.userId, {
      userId: player.userId,
      username: player.username,
      avatarId: player.avatarId,
      tier: player.tier,
      division: player.division,
      isReady: player.isReady ?? (isHost || isBot),
      isDisconnected: false,
      score: 0,
      correctCount: 0,
      currentStreak: 0,
      bestStreak: 0,
      totalAnswerTimeMs: 0,
      answeredCount: 0,
      hasAnsweredCurrent: false,
    });

    this.emitState();
    return true;
  }

  public removePlayer(userId: string): { newHostId?: string; shouldClose: boolean } {
    if (!this.players.has(userId)) return { shouldClose: false };
    this.players.delete(userId);
    this.roundAnswers.delete(userId);

    const remainingHumans = Array.from(this.players.values()).filter(
      (p) => !p.userId.startsWith('guest-bot-')
    );
    if (remainingHumans.length === 0) {
      this.cleanupTimers();
      return { shouldClose: true };
    }

    let newHostId: string | undefined;
    if (this.hostUserId === userId) {
      const nextHuman = remainingHumans[0];
      if (nextHuman) {
        this.hostUserId = nextHuman.userId;
        nextHuman.isReady = true;
        newHostId = nextHuman.userId;
      }
    }

    if (this.status === 'IN_PROGRESS') {
      const connectedHumans = remainingHumans.filter((p) => !p.isDisconnected);
      if (connectedHumans.length === 0) {
        this.status = 'ABORTED';
        this.cleanupTimers();
      } else if (this.phase === 'QUESTION') {
        this.checkEarlyRoundResolve();
      }
    }

    this.emitState();
    return { newHostId, shouldClose: false };
  }

  public kickPlayer(
    requesterId: string,
    targetUserId: string
  ): { success: boolean; error?: string; kickedPlayer?: LyricsPlayerInGame } {
    if (requesterId !== this.hostUserId) {
      return { success: false, error: 'Only the room host can kick players.' };
    }
    if (this.status !== 'WAITING') {
      return { success: false, error: 'Cannot kick players once the match has started.' };
    }
    const target = this.players.get(targetUserId);
    if (!target) {
      return { success: false, error: 'Player not found in lobby.' };
    }
    this.players.delete(targetUserId);
    this.emitState();
    return { success: true, kickedPlayer: target };
  }

  public setPlayerReady(userId: string, isReady: boolean): boolean {
    if (this.status !== 'WAITING') return false;
    const player = this.players.get(userId);
    if (!player) return false;
    player.isReady = userId === this.hostUserId ? true : isReady;
    this.emitState();
    return true;
  }

  public markPlayerDisconnected(userId: string): void {
    const p = this.players.get(userId);
    if (!p) return;
    p.isDisconnected = true;
    p.disconnectedAt = Date.now();
    this.emitState();
    if (this.status === 'IN_PROGRESS' && this.phase === 'QUESTION') {
      this.checkEarlyRoundResolve();
    }
  }

  public markPlayerReconnected(userId: string): void {
    const p = this.players.get(userId);
    if (!p) return;
    p.isDisconnected = false;
    p.disconnectedAt = undefined;
    this.emitState();
  }

  public updateSettings(userId: string, partial: Partial<LyricsRoomSettings>): boolean {
    if (this.status !== 'WAITING' || this.mode !== 'PRIVATE' || userId !== this.hostUserId) {
      return false;
    }

    if (partial.category && VALID_CATEGORIES.has(partial.category)) {
      this.settings.category = partial.category as LyricsCategoryId;
    }
    if (partial.difficulty && ['ALL', 'EASY', 'NORMAL', 'HARD'].includes(partial.difficulty)) {
      this.settings.difficulty = partial.difficulty as LyricsDifficultyFilter;
    }
    if (partial.questionCount && LYRICS_QUESTION_COUNTS.includes(partial.questionCount)) {
      this.settings.questionCount = partial.questionCount;
    }
    if (partial.timePerQuestionSec && LYRICS_TIME_PRESETS.includes(partial.timePerQuestionSec)) {
      this.settings.timePerQuestionSec = partial.timePerQuestionSec;
    }

    this.emitState();
    return true;
  }

  public addChatMessage(msg: Omit<RoomChatMessage, 'id' | 'roomId' | 'timestamp'>): RoomChatMessage {
    const full: RoomChatMessage = {
      ...msg,
      id: crypto.randomUUID(),
      roomId: this.roomId,
      timestamp: Date.now(),
    };
    this.chatHistory.push(full);
    if (this.chatHistory.length > 60) {
      this.chatHistory.shift();
    }
    return full;
  }

  public canStart(): { ok: boolean; reason?: string } {
    if (this.status !== 'WAITING') return { ok: false, reason: 'Match already started.' };
    if (this.players.size < this.minPlayers) {
      return { ok: false, reason: `Need at least ${this.minPlayers} players to start.` };
    }
    for (const p of this.players.values()) {
      if (!p.isReady) {
        return { ok: false, reason: 'Waiting for all players to be ready.' };
      }
    }
    return { ok: true };
  }

  public startWithCountdown(): boolean {
    const check = this.canStart();
    if (!check.ok) return false;

    this.status = 'COUNTDOWN';
    this.emitState();

    let remaining = this.countdownSec;
    this.callbacks.onCountdownTick?.({ remainingSec: remaining });

    this.countdownTimer = setInterval(() => {
      remaining -= 1;
      if (remaining > 0) {
        this.callbacks.onCountdownTick?.({ remainingSec: remaining });
      } else {
        if (this.countdownTimer) {
          clearInterval(this.countdownTimer);
          this.countdownTimer = null;
        }
        this.startMatch();
      }
    }, 1000);

    return true;
  }

  public startMatch(): boolean {
    if (this.status !== 'WAITING' && this.status !== 'COUNTDOWN') return false;
    if (this.players.size < this.minPlayers) return false;

    this.deck = drawLyricsDeck({
      category: this.mode === 'RANKED' ? 'ALL_RANDOM' : this.settings.category,
      difficulty: this.mode === 'RANKED' ? 'ALL' : this.settings.difficulty,
      count: this.totalRounds,
      excludeIds: Array.from(this.usedQuestionIds),
    });

    for (const q of this.deck) {
      this.usedQuestionIds.add(q.id);
    }

    for (const p of this.players.values()) {
      p.score = 0;
      p.correctCount = 0;
      p.currentStreak = 0;
      p.bestStreak = 0;
      p.totalAnswerTimeMs = 0;
      p.answeredCount = 0;
      p.hasAnsweredCurrent = false;
      p.lastChoiceIndex = undefined;
      p.lastIsCorrect = undefined;
      p.lastPointsEarned = undefined;
      p.placement = undefined;
    }

    this.roundNumber = 0;
    this.lastRoundResult = undefined;
    this.status = 'IN_PROGRESS';
    this.startNextRound();
    return true;
  }

  private startNextRound(): void {
    this.cleanupRoundTimers();

    if (this.roundNumber >= this.deck.length) {
      this.finishMatch();
      return;
    }

    this.roundNumber += 1;
    this.currentQuestion = this.deck[this.roundNumber - 1];
    this.currentChoiceSet = buildLyricsChoices(
      this.currentQuestion,
      `${this.roomId}-r${this.roundNumber}`
    );
    this.phase = 'QUESTION';
    this.roundAnswers.clear();
    this.lastRoundResult = undefined;
    this.questionPhaseStartMs = Date.now();

    const durationSec = this.effectiveTimeSec;
    this.phaseDeadlineUtc = this.questionPhaseStartMs + durationSec * 1000;

    for (const p of this.players.values()) {
      p.hasAnsweredCurrent = false;
      p.lastChoiceIndex = undefined;
      p.lastIsCorrect = undefined;
      p.lastPointsEarned = undefined;
    }

    this.emitState();

    this.phaseTimeout = setTimeout(() => {
      this.phaseTimeout = null;
      this.resolveCurrentRound();
    }, durationSec * 1000);

    this.scheduleBotAnswers(durationSec * 1000);
  }

  private scheduleBotAnswers(durationMs: number): void {
    if (!this.currentQuestion || !this.currentChoiceSet) return;
    const correctIndex = this.currentChoiceSet.correctIndex;
    const difficultyAdj =
      this.currentQuestion.difficulty === 'EASY'
        ? 0.12
        : this.currentQuestion.difficulty === 'HARD'
        ? -0.14
        : 0;

    for (const p of this.players.values()) {
      if (!p.userId.startsWith('guest-bot-')) continue;
      const baseAcc = TIER_BOT_ACCURACY[p.tier] ?? 0.65;
      const hitProb = Math.min(0.92, Math.max(0.25, baseAcc + difficultyAdj));
      const delayMs = Math.min(durationMs - 800, 1800 + Math.floor(Math.random() * Math.min(6000, durationMs * 0.55)));

      const t = setTimeout(() => {
        this.botTimeouts.delete(t);
        if (this.status !== 'IN_PROGRESS' || this.phase !== 'QUESTION') return;

        let pick = correctIndex;
        if (Math.random() > hitProb) {
          const wrongIndices = [0, 1, 2, 3].filter((idx) => idx !== correctIndex);
          pick = wrongIndices[Math.floor(Math.random() * wrongIndices.length)];
        }
        this.submitAnswer(p.userId, pick);
      }, Math.max(400, delayMs));

      this.botTimeouts.add(t);
    }
  }

  public submitAnswer(userId: string, choiceIndex: number): { accepted: boolean; reason?: string } {
    if (this.status !== 'IN_PROGRESS' || this.phase !== 'QUESTION') {
      return { accepted: false, reason: 'NOT_QUESTION_PHASE' };
    }
    const player = this.players.get(userId);
    if (!player) return { accepted: false, reason: 'PLAYER_NOT_IN_ROOM' };
    if (this.roundAnswers.has(userId)) return { accepted: false, reason: 'ALREADY_ANSWERED' };
    if (!Number.isInteger(choiceIndex) || choiceIndex < 0 || choiceIndex > 3) {
      return { accepted: false, reason: 'INVALID_CHOICE' };
    }

    const answerTimeMs = Math.max(50, Date.now() - this.questionPhaseStartMs);
    this.roundAnswers.set(userId, { choiceIndex, answerTimeMs });
    player.hasAnsweredCurrent = true;

    this.callbacks.onPlayerAnswered?.({ userId });
    this.emitState();
    this.checkEarlyRoundResolve();
    return { accepted: true };
  }

  private checkEarlyRoundResolve(): void {
    const activePlayers = Array.from(this.players.values()).filter((p) => !p.isDisconnected);
    if (activePlayers.length > 0 && activePlayers.every((p) => this.roundAnswers.has(p.userId))) {
      this.resolveCurrentRound();
    }
  }

  private resolveCurrentRound(): void {
    if (this.phase !== 'QUESTION' || !this.currentQuestion || !this.currentChoiceSet) return;
    this.cleanupRoundTimers();

    this.phase = 'ROUND_RESULT';
    const q = this.currentQuestion;
    const { choices, correctIndex } = this.currentChoiceSet;
    const timeLimitMs = this.effectiveTimeSec * 1000;
    const outcomes: LyricsPlayerRoundOutcome[] = [];

    for (const p of this.players.values()) {
      const rec = this.roundAnswers.get(p.userId);
      const timedOut = !rec;
      const isCorrect = !timedOut && rec.choiceIndex === correctIndex;
      const answerTimeMs = rec ? rec.answerTimeMs : timeLimitMs;

      if (isCorrect) {
        p.currentStreak += 1;
        p.bestStreak = Math.max(p.bestStreak, p.currentStreak);
        p.correctCount += 1;
      } else {
        p.currentStreak = 0;
      }

      const breakdown = calculateLyricsRoundPoints({
        isCorrect,
        answerTimeMs,
        timeLimitMs,
        streakAfter: p.currentStreak,
      });

      p.score += breakdown.totalPoints;
      p.totalAnswerTimeMs += answerTimeMs;
      p.answeredCount += 1;
      p.lastChoiceIndex = rec ? rec.choiceIndex : undefined;
      p.lastIsCorrect = isCorrect;
      p.lastPointsEarned = breakdown.totalPoints;

      outcomes.push({
        userId: p.userId,
        username: p.username,
        choiceIndex: rec ? rec.choiceIndex : null,
        choiceText: rec ? choices[rec.choiceIndex] : 'Timed out',
        isCorrect,
        timedOut,
        answerTimeMs,
        pointsEarned: breakdown.totalPoints,
        streakAfter: p.currentStreak,
        totalScore: p.score,
      });
    }

    outcomes.sort((a, b) => b.pointsEarned - a.pointsEarned || a.answerTimeMs - b.answerTimeMs);

    const hasNext = this.roundNumber < this.deck.length;
    const nextRoundStartsAtUtc = Date.now() + this.resultDelayMs;

    const payload: LyricsRoundResultPayload = {
      roundNumber: this.roundNumber,
      totalRounds: this.deck.length,
      questionId: q.id,
      category: q.category,
      difficulty: q.difficulty,
      songTitle: q.songTitle,
      artist: q.artist,
      year: q.year,
      lyricLine1: q.lyricLine1,
      lyricLine2: q.lyricLine2,
      choices,
      correctIndex,
      correctAnswer: q.correctAnswer,
      outcomes,
      nextRoundStartsAtUtc: hasNext ? nextRoundStartsAtUtc : undefined,
    };

    this.lastRoundResult = payload;
    this.phaseDeadlineUtc = nextRoundStartsAtUtc;
    this.callbacks.onRoundEnded?.(payload);
    this.emitState();

    this.nextRoundTimeout = setTimeout(() => {
      this.nextRoundTimeout = null;
      if (this.status !== 'IN_PROGRESS') return;
      if (hasNext) {
        this.startNextRound();
      } else {
        this.finishMatch();
      }
    }, this.resultDelayMs);
  }

  private finishMatch(): void {
    this.cleanupTimers();
    this.status = 'FINISHED';

    const standings = Array.from(this.players.values()).sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score;
      if (b.correctCount !== a.correctCount) return b.correctCount - a.correctCount;
      const avgA = a.answeredCount > 0 ? a.totalAnswerTimeMs / a.answeredCount : Number.MAX_SAFE_INTEGER;
      const avgB = b.answeredCount > 0 ? b.totalAnswerTimeMs / b.answeredCount : Number.MAX_SAFE_INTEGER;
      return avgA - avgB;
    });

    standings.forEach((p, idx) => {
      p.placement = idx + 1;
    });

    const isDraw =
      standings.length >= 2 &&
      standings[0].score === standings[1].score &&
      standings[0].correctCount === standings[1].correctCount;

    const winnerId = standings[0]?.userId || '';
    this.emitState();
    this.callbacks.onMatchEnded?.({ winnerId, isDraw, standings });
  }

  public resetToLobby(): boolean {
    if (this.status !== 'FINISHED' && this.status !== 'ABORTED') return false;
    this.cleanupTimers();
    this.status = 'WAITING';
    this.phase = 'QUESTION';
    this.roundNumber = 0;
    this.currentQuestion = null;
    this.currentChoiceSet = null;
    this.lastRoundResult = undefined;
    this.roundAnswers.clear();

    for (const p of this.players.values()) {
      p.isReady = p.userId === this.hostUserId || p.userId.startsWith('guest-bot-');
      p.score = 0;
      p.correctCount = 0;
      p.currentStreak = 0;
      p.bestStreak = 0;
      p.totalAnswerTimeMs = 0;
      p.answeredCount = 0;
      p.hasAnsweredCurrent = false;
      p.lastChoiceIndex = undefined;
      p.lastIsCorrect = undefined;
      p.lastPointsEarned = undefined;
      p.placement = undefined;
    }

    this.emitState();
    return true;
  }

  public getSummaryForUser(userId?: string): LyricsRoomSummary {
    const now = Date.now();
    const playersList = Array.from(this.players.values()).map((p) => ({
      ...p,
      lastChoiceIndex: this.phase === 'ROUND_RESULT' || this.status === 'FINISHED' ? p.lastChoiceIndex : undefined,
      lastIsCorrect: this.phase === 'ROUND_RESULT' || this.status === 'FINISHED' ? p.lastIsCorrect : undefined,
      lastPointsEarned: this.phase === 'ROUND_RESULT' || this.status === 'FINISHED' ? p.lastPointsEarned : undefined,
    }));

    let roundState: LyricsRoundState | undefined;
    if (this.status === 'IN_PROGRESS' && this.currentQuestion && this.currentChoiceSet) {
      const showArtistHint = this.mode !== 'RANKED' && this.currentQuestion.difficulty !== 'HARD';
      roundState = {
        roundNumber: this.roundNumber,
        totalRounds: this.deck.length,
        category: this.currentQuestion.category,
        difficulty: this.currentQuestion.difficulty,
        eraLabel: this.currentQuestion.eraLabel,
        artistHint: showArtistHint ? this.currentQuestion.artist : undefined,
        lyricLine1: this.currentQuestion.lyricLine1,
        lyricLine2: this.currentQuestion.lyricLine2,
        choices: this.currentChoiceSet.choices,
        phase: this.phase,
        phaseDurationSec: this.phase === 'QUESTION' ? this.effectiveTimeSec : Math.round(this.resultDelayMs / 1000),
        phaseDeadlineUtc: this.phaseDeadlineUtc,
        serverNowUtc: now,
      };
    }

    const myAnswer = userId ? this.roundAnswers.get(userId) : undefined;

    return {
      roomId: this.roomId,
      roomCode: this.roomCode,
      gameType: 'LYRICS',
      mode: this.mode,
      status: this.status,
      hostUserId: this.hostUserId,
      settings: { ...this.settings },
      minPlayers: this.minPlayers,
      maxPlayers: this.maxPlayers,
      players: playersList,
      roundState,
      lastRoundResult: this.lastRoundResult,
      myChoiceIndex: myAnswer?.choiceIndex,
      chatHistory: this.chatHistory.slice(-40),
    };
  }

  private emitState(): void {
    this.callbacks.onStateChange?.();
  }

  private cleanupRoundTimers(): void {
    if (this.phaseTimeout) {
      clearTimeout(this.phaseTimeout);
      this.phaseTimeout = null;
    }
    if (this.nextRoundTimeout) {
      clearTimeout(this.nextRoundTimeout);
      this.nextRoundTimeout = null;
    }
    for (const t of this.botTimeouts) {
      clearTimeout(t);
    }
    this.botTimeouts.clear();
  }

  private cleanupTimers(): void {
    this.cleanupRoundTimers();
    if (this.countdownTimer) {
      clearInterval(this.countdownTimer);
      this.countdownTimer = null;
    }
  }

  public cleanup(): void {
    this.cleanupTimers();
  }
}
