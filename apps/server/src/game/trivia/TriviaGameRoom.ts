import {
  AcademicRankTier,
  DEFAULT_TRIVIA_SETTINGS,
  drawTriviaDeck,
  evaluateTriviaAnswer,
  GameMode,
  getTriviaCategoryLabel,
  RoomChatMessage,
  RoomStatus,
  TRIVIA_ALL_WAGERS,
  TRIVIA_ANSWER_PRESETS,
  TRIVIA_CATEGORY_MAP,
  TRIVIA_MAX_PLAYERS,
  TRIVIA_MIN_PLAYERS,
  TRIVIA_ROUND_RESULT_DELAY_MS,
  TRIVIA_TOTAL_ROUNDS,
  TRIVIA_WAGER_PRESETS,
  TriviaCategoryId,
  TriviaDifficultyFilter,
  TriviaPhase,
  TriviaPlayerInGame,
  TriviaQuestion,
  TriviaRoomSummary,
  TriviaRoundResultPayload,
  TriviaRoundState,
  TriviaRoundSubmissionReveal,
  TriviaSettings,
} from '@wordchain/shared';
import crypto from 'crypto';
import { TurnTimer } from '../TurnTimer.js';

export interface TriviaGameRoomCallbacks {
  onStateChange?: () => void;
  onCountdownTick?: (payload: { remainingSec: number }) => void;
  onPlayerWagered?: (payload: { userId: string }) => void;
  onPlayerAnswered?: (payload: { userId: string; passed: boolean }) => void;
  onRoundEnded?: (payload: TriviaRoundResultPayload) => void;
  onMatchEnded?: (payload: {
    winnerId: string;
    isDraw?: boolean;
    standings: TriviaPlayerInGame[];
  }) => void;
}

export interface TriviaGameRoomOptions {
  roomId?: string;
  roomCode?: string;
  mode: GameMode;
  hostUserId: string;
  settings?: Partial<TriviaSettings>;
  maxPlayers?: number;
  resultDelayMs?: number;
  countdownSec?: number;
  callbacks?: TriviaGameRoomCallbacks;
}

interface SecretWagerRecord {
  wager: number;
  auto: boolean;
}

interface SecretAnswerRecord {
  submittedAnswer: string;
  passed: boolean;
  answerTimeMs: number;
}

const BOT_WRONG_ANSWERS = [
  'Not sure',
  'Alexander',
  'Jupiter',
  '1984',
  'London',
  'Quantum',
  'Atlantic',
  'Apollo',
  'Geneva',
  'Mercury',
];

const TIER_BOT_ACCURACY: Record<AcademicRankTier, number> = {
  NURSERY: 0.44,
  KINDER: 0.48,
  GRADER: 0.52,
  HIGH_SCHOOL: 0.56,
  UNDERGRAD: 0.61,
  CUM_LAUDE: 0.66,
  MAGNA_CUM_LAUDE: 0.70,
  SUMMA_CUM_LAUDE: 0.74,
  MASTERAL: 0.78,
  DOCTORATE: 0.81,
  SCIENTIST: 0.85,
};

export class TriviaGameRoom {
  public readonly roomId: string;
  public readonly roomCode: string;
  public readonly gameType = 'TRIVIA' as const;
  public readonly mode: GameMode;
  public readonly createdAt: number = Date.now();
  public hostUserId: string;
  public settings: TriviaSettings;

  public status: RoomStatus = 'WAITING';
  public phase: TriviaPhase = 'WAITING';
  public players: Map<string, TriviaPlayerInGame> = new Map();
  public roundNumber: number = 0;
  public readonly totalRounds: number = TRIVIA_TOTAL_ROUNDS;
  public readonly minPlayers: number = TRIVIA_MIN_PLAYERS;
  public readonly maxPlayers: number;
  private readonly resultDelayMs: number;
  private readonly countdownSec: number;

  private deck: TriviaQuestion[] = [];
  private usedQuestionIds: Set<string> = new Set();
  private currentQuestion: TriviaQuestion | null = null;
  private roundWagers: Map<string, SecretWagerRecord> = new Map();
  private roundAnswers: Map<string, SecretAnswerRecord> = new Map();
  private answerPhaseStartMs: number = 0;
  private lastRoundResult?: TriviaRoundResultPayload;

  private chatMessages: RoomChatMessage[] = [];
  private activeTimer: TurnTimer | null = null;
  private countdownInterval: NodeJS.Timeout | null = null;
  private nextRoundTimer: NodeJS.Timeout | null = null;
  private botTimeouts: NodeJS.Timeout[] = [];
  private callbacks: TriviaGameRoomCallbacks;

  constructor(options: TriviaGameRoomOptions) {
    this.roomId = options.roomId || crypto.randomUUID();
    this.roomCode = options.roomCode || this.generateRoomCode();
    this.mode = options.mode;
    this.hostUserId = options.hostUserId;
    this.maxPlayers = Math.min(TRIVIA_MAX_PLAYERS, Math.max(TRIVIA_MIN_PLAYERS, options.maxPlayers || TRIVIA_MAX_PLAYERS));
    this.resultDelayMs = options.resultDelayMs ?? TRIVIA_ROUND_RESULT_DELAY_MS;
    this.countdownSec = options.countdownSec ?? 3;
    this.callbacks = options.callbacks || {};
    this.settings = this.normalizeSettings(options.settings);
  }

  private generateRoomCode(): string {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let code = '';
    for (let i = 0; i < 6; i++) {
      code += chars[Math.floor(Math.random() * chars.length)];
    }
    return code;
  }

  private normalizeSettings(patch?: Partial<TriviaSettings>): TriviaSettings {
    const base = this.settings || DEFAULT_TRIVIA_SETTINGS;
    const rawCat = patch?.category ?? base.category;
    const category: TriviaCategoryId =
      rawCat === 'MIXED' || rawCat in TRIVIA_CATEGORY_MAP ? rawCat : 'MIXED';

    const rawDiff = patch?.difficulty ?? base.difficulty;
    const difficulty: TriviaDifficultyFilter =
      rawDiff === 'ALL' || rawDiff === 'EASY' || rawDiff === 'MEDIUM' || rawDiff === 'HARD'
        ? rawDiff
        : 'ALL';

    const rawWagerSec = Number(patch?.wagerSec ?? base.wagerSec);
    const wagerSec = Number.isFinite(rawWagerSec)
      ? Math.min(20, Math.max(5, Math.round(rawWagerSec)))
      : DEFAULT_TRIVIA_SETTINGS.wagerSec;

    const rawAnswerSec = Number(patch?.answerSec ?? base.answerSec);
    const answerSec = Number.isFinite(rawAnswerSec)
      ? Math.min(60, Math.max(10, Math.round(rawAnswerSec)))
      : DEFAULT_TRIVIA_SETTINGS.answerSec;

    return { category, difficulty, wagerSec, answerSec };
  }

  public updateSettings(requesterUserId: string, patch: Partial<TriviaSettings>): boolean {
    if (this.status !== 'WAITING') return false;
    if (requesterUserId !== this.hostUserId) return false;
    this.settings = this.normalizeSettings(patch);
    this.callbacks.onStateChange?.();
    return true;
  }

  public isBot(userId: string): boolean {
    return userId.startsWith('guest-bot-');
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
    if (this.players.size >= this.maxPlayers) return false;
    if (this.players.has(player.userId)) return false;

    this.players.set(player.userId, {
      userId: player.userId,
      username: player.username,
      avatarId: player.avatarId,
      tier: player.tier,
      division: player.division,
      isReady: player.isReady ?? this.isBot(player.userId),
      isDisconnected: false,
      score: 0,
      correctCount: 0,
      totalAnswerTimeMs: 0,
      availableWagers: [...TRIVIA_ALL_WAGERS],
      chipHistory: [],
      hasWagered: false,
      hasAnswered: false,
      passedThisRound: false,
    });

    this.callbacks.onStateChange?.();
    return true;
  }

  public setCallbacks(callbacks: TriviaGameRoomCallbacks): void {
    this.callbacks = callbacks;
  }

  public removePlayer(userId: string): { newHostId?: string; shouldClose: boolean } {
    if (!this.players.has(userId)) {
      return { shouldClose: this.players.size === 0 };
    }
    this.players.delete(userId);
    this.roundWagers.delete(userId);
    this.roundAnswers.delete(userId);

    const remainingHumans = Array.from(this.players.values()).filter((p) => !this.isBot(p.userId));
    if (remainingHumans.length === 0) {
      this.cleanup();
      return { shouldClose: true };
    }

    let newHostId: string | undefined;
    if (this.hostUserId === userId) {
      const nextHost = remainingHumans[0];
      if (nextHost) {
        this.hostUserId = nextHost.userId;
        newHostId = nextHost.userId;
      }
    }

    if (this.status === 'IN_PROGRESS') {
      if (this.players.size < 2) {
        this.finishMatch();
        return { newHostId, shouldClose: false };
      }
      this.checkEarlyPhaseCompletion();
    }

    this.callbacks.onStateChange?.();
    return { newHostId, shouldClose: false };
  }

  public kickPlayer(
    requesterId: string,
    targetUserId: string
  ): { success: boolean; error?: string; kickedPlayer?: TriviaPlayerInGame } {
    if (requesterId !== this.hostUserId) {
      return { success: false, error: 'Only the host can kick players.' };
    }
    if (requesterId === targetUserId) {
      return { success: false, error: 'You cannot kick yourself.' };
    }
    if (this.status !== 'WAITING') {
      return { success: false, error: 'Players can only be kicked while in the lobby.' };
    }
    const target = this.players.get(targetUserId);
    if (!target) {
      return { success: false, error: 'Player not found in this room.' };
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
    this.callbacks.onStateChange?.();
    return true;
  }

  public canStart(): boolean {
    if (this.status !== 'WAITING') return false;
    if (this.players.size < this.minPlayers) return false;
    return Array.from(this.players.values()).every(
      (p) => p.isReady || p.userId === this.hostUserId || this.isBot(p.userId)
    );
  }

  public addChatMessage(msg: RoomChatMessage): void {
    this.chatMessages.push(msg);
    if (this.chatMessages.length > 60) {
      this.chatMessages.shift();
    }
  }

  public markPlayerDisconnected(userId: string): void {
    const player = this.players.get(userId);
    if (!player) return;
    player.isDisconnected = true;
    player.disconnectedAt = Date.now();
    this.callbacks.onStateChange?.();
    this.checkEarlyPhaseCompletion();
  }

  public markPlayerReconnected(userId: string): void {
    const player = this.players.get(userId);
    if (!player) return;
    player.isDisconnected = false;
    player.disconnectedAt = undefined;
    this.callbacks.onStateChange?.();
  }

  public startCountdown(): boolean {
    if (this.status !== 'WAITING') return false;
    if (this.players.size < this.minPlayers) return false;

    this.status = 'COUNTDOWN';
    this.phase = 'COUNTDOWN';
    this.callbacks.onStateChange?.();

    let remaining = this.countdownSec;
    this.callbacks.onCountdownTick?.({ remainingSec: remaining });

    if (remaining <= 0) {
      this.startMatch();
      return true;
    }

    this.countdownInterval = setInterval(() => {
      remaining -= 1;
      if (remaining > 0) {
        this.callbacks.onCountdownTick?.({ remainingSec: remaining });
      } else {
        if (this.countdownInterval) {
          clearInterval(this.countdownInterval);
          this.countdownInterval = null;
        }
        this.startMatch();
      }
    }, 1000);

    return true;
  }

  public startMatch(): void {
    if (this.countdownInterval) {
      clearInterval(this.countdownInterval);
      this.countdownInterval = null;
    }

    // Draw 10 fresh, balanced questions avoiding previously played ones in this room
    this.deck = drawTriviaDeck({
      category: this.settings.category,
      difficulty: this.settings.difficulty,
      count: this.totalRounds,
      excludeIds: this.usedQuestionIds,
    });
    for (const q of this.deck) {
      this.usedQuestionIds.add(q.id);
    }

    this.roundNumber = 0;
    this.lastRoundResult = undefined;
    for (const p of this.players.values()) {
      p.score = 0;
      p.correctCount = 0;
      p.totalAnswerTimeMs = 0;
      p.availableWagers = [...TRIVIA_ALL_WAGERS];
      p.chipHistory = [];
      p.hasWagered = false;
      p.hasAnswered = false;
      p.passedThisRound = false;
      p.currentWager = undefined;
      p.lastSubmittedAnswer = undefined;
      p.lastAnswerCorrect = undefined;
      p.lastPointsEarned = undefined;
      p.placement = undefined;
    }

    this.status = 'IN_PROGRESS';
    this.startNextRound();
  }

  private startNextRound(): void {
    this.clearTimers();

    if (this.roundNumber >= this.totalRounds || this.roundNumber >= this.deck.length) {
      this.finishMatch();
      return;
    }

    this.roundNumber += 1;
    this.currentQuestion = this.deck[this.roundNumber - 1];
    this.phase = 'WAGERING';
    this.roundWagers.clear();
    this.roundAnswers.clear();

    for (const p of this.players.values()) {
      p.hasWagered = false;
      p.hasAnswered = false;
      p.passedThisRound = false;
      p.currentWager = undefined;
      p.lastSubmittedAnswer = undefined;
      p.lastAnswerCorrect = undefined;
      p.lastPointsEarned = undefined;
    }

    this.activeTimer = new TurnTimer({
      durationMs: this.settings.wagerSec * 1000,
      onTimeout: () => {
        this.finalizeWagerPhase();
      },
    });
    this.activeTimer.start();

    this.callbacks.onStateChange?.();
    this.scheduleBotWagers();
  }

  public submitWager(userId: string, wager: number): { accepted: boolean; reason?: string } {
    if (this.status !== 'IN_PROGRESS' || this.phase !== 'WAGERING') {
      return { accepted: false, reason: 'NOT_WAGERING' };
    }
    const player = this.players.get(userId);
    if (!player) return { accepted: false, reason: 'PLAYER_NOT_FOUND' };
    if (player.hasWagered) return { accepted: false, reason: 'ALREADY_WAGERED' };

    const intWager = Math.floor(wager);
    if (!Number.isInteger(wager) || intWager < 1 || intWager > 10) {
      return { accepted: false, reason: 'INVALID_WAGER' };
    }
    const idx = player.availableWagers.indexOf(intWager);
    if (idx === -1) {
      return { accepted: false, reason: 'WAGER_ALREADY_USED' };
    }

    player.availableWagers.splice(idx, 1);
    player.hasWagered = true;
    this.roundWagers.set(userId, { wager: intWager, auto: false });

    this.callbacks.onPlayerWagered?.({ userId });
    this.callbacks.onStateChange?.();

    this.checkEarlyPhaseCompletion();
    return { accepted: true };
  }

  private finalizeWagerPhase(): void {
    if (this.status !== 'IN_PROGRESS' || this.phase !== 'WAGERING') return;

    // Auto-assign the lowest remaining unused wager to any player who missed the clock
    for (const player of this.players.values()) {
      if (!player.hasWagered) {
        const lowest =
          player.availableWagers.length > 0 ? Math.min(...player.availableWagers) : 1;
        const idx = player.availableWagers.indexOf(lowest);
        if (idx !== -1) {
          player.availableWagers.splice(idx, 1);
        }
        player.hasWagered = true;
        this.roundWagers.set(player.userId, { wager: lowest, auto: true });
      }
    }

    this.beginAnsweringPhase();
  }

  private beginAnsweringPhase(): void {
    this.clearTimers();
    if (this.status !== 'IN_PROGRESS') return;

    this.phase = 'ANSWERING';
    this.answerPhaseStartMs = Date.now();

    this.activeTimer = new TurnTimer({
      durationMs: this.settings.answerSec * 1000,
      onTimeout: () => {
        this.resolveRound();
      },
    });
    this.activeTimer.start();

    this.callbacks.onStateChange?.();
    this.scheduleBotAnswers();
  }

  public submitAnswer(userId: string, rawAnswer: string): { accepted: boolean; reason?: string } {
    if (this.status !== 'IN_PROGRESS' || this.phase !== 'ANSWERING') {
      return { accepted: false, reason: 'NOT_ANSWERING' };
    }
    const player = this.players.get(userId);
    if (!player) return { accepted: false, reason: 'PLAYER_NOT_FOUND' };
    if (player.hasAnswered) return { accepted: false, reason: 'ALREADY_ANSWERED' };

    const cleaned = (rawAnswer || '').trim().slice(0, 120);
    if (!cleaned) {
      return { accepted: false, reason: 'EMPTY_ANSWER' };
    }

    const answerTimeMs = Math.max(0, Date.now() - this.answerPhaseStartMs);
    player.hasAnswered = true;
    player.passedThisRound = false;
    this.roundAnswers.set(userId, {
      submittedAnswer: cleaned,
      passed: false,
      answerTimeMs,
    });

    this.callbacks.onPlayerAnswered?.({ userId, passed: false });
    this.callbacks.onStateChange?.();

    this.checkEarlyPhaseCompletion();
    return { accepted: true };
  }

  public skipAnswer(userId: string): { accepted: boolean; reason?: string } {
    if (this.status !== 'IN_PROGRESS' || this.phase !== 'ANSWERING') {
      return { accepted: false, reason: 'NOT_ANSWERING' };
    }
    const player = this.players.get(userId);
    if (!player) return { accepted: false, reason: 'PLAYER_NOT_FOUND' };
    if (player.hasAnswered) return { accepted: false, reason: 'ALREADY_ANSWERED' };

    const answerTimeMs = Math.max(0, Date.now() - this.answerPhaseStartMs);
    player.hasAnswered = true;
    player.passedThisRound = true;
    this.roundAnswers.set(userId, {
      submittedAnswer: '',
      passed: true,
      answerTimeMs,
    });

    this.callbacks.onPlayerAnswered?.({ userId, passed: true });
    this.callbacks.onStateChange?.();

    this.checkEarlyPhaseCompletion();
    return { accepted: true };
  }

  private checkEarlyPhaseCompletion(): void {
    if (this.status !== 'IN_PROGRESS') return;

    const activePlayers = Array.from(this.players.values()).filter((p) => !p.isDisconnected);
    if (activePlayers.length === 0) return;

    if (this.phase === 'WAGERING' && activePlayers.every((p) => p.hasWagered)) {
      this.finalizeWagerPhase();
    } else if (this.phase === 'ANSWERING' && activePlayers.every((p) => p.hasAnswered)) {
      this.resolveRound();
    }
  }

  private resolveRound(): void {
    this.clearTimers();
    if (this.status !== 'IN_PROGRESS' || !this.currentQuestion) return;

    this.phase = 'ROUND_RESULT';
    const question = this.currentQuestion;
    const maxTimeMs = this.settings.answerSec * 1000;
    const submissions: TriviaRoundSubmissionReveal[] = [];

    for (const player of this.players.values()) {
      const wagerRec = this.roundWagers.get(player.userId) || { wager: 1, auto: true };
      const answerRec = this.roundAnswers.get(player.userId);
      const timedOut = !answerRec;
      const passed = answerRec?.passed ?? false;
      const submittedAnswer = answerRec?.submittedAnswer ?? '';
      const answerTimeMs = answerRec ? answerRec.answerTimeMs : maxTimeMs;

      const evalResult =
        timedOut || passed
          ? { isCorrect: false, matchType: 'NONE' as const }
          : evaluateTriviaAnswer(submittedAnswer, question);

      const pointsEarned = evalResult.isCorrect ? wagerRec.wager : 0;

      player.score += pointsEarned;
      if (evalResult.isCorrect) {
        player.correctCount += 1;
      }
      player.totalAnswerTimeMs += answerTimeMs;
      player.currentWager = wagerRec.wager;
      player.lastSubmittedAnswer = submittedAnswer;
      player.lastAnswerCorrect = evalResult.isCorrect;
      player.lastPointsEarned = pointsEarned;
      player.chipHistory.push({
        roundNumber: this.roundNumber,
        wager: wagerRec.wager,
        correct: evalResult.isCorrect,
        pointsEarned,
      });

      submissions.push({
        userId: player.userId,
        username: player.username,
        avatarId: player.avatarId,
        wager: wagerRec.wager,
        autoWagered: wagerRec.auto,
        submittedAnswer,
        passed,
        timedOut,
        isCorrect: evalResult.isCorrect,
        matchType: evalResult.matchType,
        pointsEarned,
        answerTimeMs,
        totalScore: player.score,
      });
    }

    submissions.sort((a, b) => b.pointsEarned - a.pointsEarned || b.wager - a.wager || a.answerTimeMs - b.answerTimeMs);
    const standings = this.getSortedStandings();

    const payload: TriviaRoundResultPayload = {
      roundNumber: this.roundNumber,
      totalRounds: this.totalRounds,
      category: question.category,
      categoryLabel: getTriviaCategoryLabel(question.category),
      difficulty: question.difficulty,
      themeClue: question.themeClue,
      prompt: question.prompt,
      canonicalAnswer: question.canonicalAnswer,
      explanation: question.explanation,
      submissions,
      standings,
    };

    this.lastRoundResult = payload;
    this.callbacks.onRoundEnded?.(payload);
    this.callbacks.onStateChange?.();

    this.nextRoundTimer = setTimeout(() => {
      if (this.roundNumber >= this.totalRounds) {
        this.finishMatch();
      } else {
        this.startNextRound();
      }
    }, this.resultDelayMs);
  }

  public getSortedStandings(): TriviaPlayerInGame[] {
    const list = Array.from(this.players.values());
    list.sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score;
      if (b.correctCount !== a.correctCount) return b.correctCount - a.correctCount;
      const avgA = a.correctCount > 0 ? a.score / a.correctCount : 0;
      const avgB = b.correctCount > 0 ? b.score / b.correctCount : 0;
      if (avgB !== avgA) return avgB - avgA;
      return a.totalAnswerTimeMs - b.totalAnswerTimeMs;
    });
    return list;
  }

  private finishMatch(): void {
    this.clearTimers();
    if (this.status === 'FINISHED') return;

    this.status = 'FINISHED';
    this.phase = 'FINISHED';

    const standings = this.getSortedStandings();
    standings.forEach((p, idx) => {
      p.placement = idx + 1;
    });

    const isDraw =
      standings.length >= 2 &&
      standings[0].score === standings[1].score &&
      standings[0].correctCount === standings[1].correctCount;

    const winnerId = standings[0]?.userId || '';
    this.callbacks.onStateChange?.();
    this.callbacks.onMatchEnded?.({
      winnerId,
      isDraw,
      standings,
    });
  }

  public resetToLobby(): boolean {
    return this.resetForRematch();
  }

  public resetForRematch(): boolean {
    if (this.status !== 'FINISHED') return false;
    this.clearTimers();
    this.status = 'WAITING';
    this.phase = 'WAITING';
    this.roundNumber = 0;
    this.currentQuestion = null;
    this.lastRoundResult = undefined;
    this.roundWagers.clear();
    this.roundAnswers.clear();

    for (const p of this.players.values()) {
      p.isReady = p.userId === this.hostUserId || this.isBot(p.userId);
      p.score = 0;
      p.correctCount = 0;
      p.totalAnswerTimeMs = 0;
      p.availableWagers = [...TRIVIA_ALL_WAGERS];
      p.chipHistory = [];
      p.hasWagered = false;
      p.hasAnswered = false;
      p.passedThisRound = false;
      p.currentWager = undefined;
      p.lastSubmittedAnswer = undefined;
      p.lastAnswerCorrect = undefined;
      p.lastPointsEarned = undefined;
      p.placement = undefined;
    }

    this.callbacks.onStateChange?.();
    return true;
  }

  private scheduleBotWagers(): void {
    if (!this.currentQuestion) return;
    const question = this.currentQuestion;
    const roundSnapshot = this.roundNumber;

    for (const player of this.players.values()) {
      if (!this.isBot(player.userId) || player.availableWagers.length === 0) continue;

      const delayMs = Math.min(
        this.settings.wagerSec * 1000 - 1200,
        1200 + Math.floor(Math.random() * 3800)
      );

      const t = setTimeout(() => {
        if (this.status !== 'IN_PROGRESS' || this.phase !== 'WAGERING' || this.roundNumber !== roundSnapshot) {
          return;
        }
        const sortedChips = [...player.availableWagers].sort((a, b) => a - b);
        if (sortedChips.length === 0) return;

        // Higher-confidence bots stake higher chips on EASY/MEDIUM and conserve on HARD
        const confidenceBias =
          question.difficulty === 'EASY' ? 0.72 : question.difficulty === 'MEDIUM' ? 0.5 : 0.25;
        const noisy = Math.min(0.99, Math.max(0.01, confidenceBias + (Math.random() - 0.5) * 0.55));
        const pickIndex = Math.min(sortedChips.length - 1, Math.floor(noisy * sortedChips.length));
        this.submitWager(player.userId, sortedChips[pickIndex]);
      }, Math.max(500, delayMs));

      this.botTimeouts.push(t);
    }
  }

  private scheduleBotAnswers(): void {
    if (!this.currentQuestion) return;
    const question = this.currentQuestion;
    const roundSnapshot = this.roundNumber;

    for (const player of this.players.values()) {
      if (!this.isBot(player.userId)) continue;

      const baseAcc = TIER_BOT_ACCURACY[player.tier] ?? 0.55;
      const diffMod =
        question.difficulty === 'EASY' ? 0.16 : question.difficulty === 'MEDIUM' ? 0.0 : -0.18;
      const winProb = Math.min(0.93, Math.max(0.18, baseAcc + diffMod));
      const willAnswerCorrectly = Math.random() < winProb;

      const delayMs = Math.min(
        this.settings.answerSec * 1000 - 1500,
        2200 + Math.floor(Math.random() * Math.min(9500, this.settings.answerSec * 500))
      );

      const t = setTimeout(() => {
        if (this.status !== 'IN_PROGRESS' || this.phase !== 'ANSWERING' || this.roundNumber !== roundSnapshot) {
          return;
        }
        if (willAnswerCorrectly) {
          this.submitAnswer(player.userId, question.canonicalAnswer);
        } else if (Math.random() < 0.45) {
          this.skipAnswer(player.userId);
        } else {
          const decoy = BOT_WRONG_ANSWERS[Math.floor(Math.random() * BOT_WRONG_ANSWERS.length)];
          this.submitAnswer(player.userId, decoy);
        }
      }, Math.max(800, delayMs));

      this.botTimeouts.push(t);
    }
  }

  private clearTimers(): void {
    if (this.activeTimer) {
      this.activeTimer.stop();
      this.activeTimer = null;
    }
    if (this.nextRoundTimer) {
      clearTimeout(this.nextRoundTimer);
      this.nextRoundTimer = null;
    }
    for (const t of this.botTimeouts) {
      clearTimeout(t);
    }
    this.botTimeouts = [];
  }

  public cleanup(): void {
    this.clearTimers();
    if (this.countdownInterval) {
      clearInterval(this.countdownInterval);
      this.countdownInterval = null;
    }
  }

  /**
   * Returns a privacy-safe room snapshot tailored to recipientUserId.
   * Secret wagers and submitted answers are never exposed to other players until ROUND_RESULT.
   */
  public getSummaryForUser(recipientUserId?: string): TriviaRoomSummary {
    const revealSecrets = this.phase === 'ROUND_RESULT' || this.phase === 'FINISHED';
    const playersList: TriviaPlayerInGame[] = Array.from(this.players.values()).map((p) => ({
      ...p,
      availableWagers: [...p.availableWagers],
      chipHistory: [...p.chipHistory],
      currentWager: revealSecrets || p.userId === recipientUserId ? p.currentWager : undefined,
      lastSubmittedAnswer: revealSecrets || p.userId === recipientUserId ? p.lastSubmittedAnswer : undefined,
      lastAnswerCorrect: revealSecrets ? p.lastAnswerCorrect : undefined,
      lastPointsEarned: revealSecrets ? p.lastPointsEarned : undefined,
    }));

    const now = Date.now();
    let roundState: TriviaRoundState | undefined;

    if (this.currentQuestion && this.roundNumber > 0) {
      const phaseDurationSec =
        this.phase === 'WAGERING'
          ? this.settings.wagerSec
          : this.phase === 'ANSWERING'
          ? this.settings.answerSec
          : Math.ceil(this.resultDelayMs / 1000);

      const deadlineUtc =
        this.phase === 'WAGERING' || this.phase === 'ANSWERING'
          ? this.activeTimer?.getDeadlineUtc() || now + phaseDurationSec * 1000
          : now + this.resultDelayMs;

      roundState = {
        roundNumber: this.roundNumber,
        totalRounds: this.totalRounds,
        phase: this.phase,
        category: this.currentQuestion.category,
        categoryLabel: getTriviaCategoryLabel(this.currentQuestion.category),
        difficulty: this.currentQuestion.difficulty,
        themeClue: this.currentQuestion.themeClue,
        prompt: this.phase !== 'WAGERING' ? this.currentQuestion.prompt : undefined,
        canonicalAnswer: revealSecrets ? this.currentQuestion.canonicalAnswer : undefined,
        explanation: revealSecrets ? this.currentQuestion.explanation : undefined,
        phaseDurationSec,
        phaseDeadlineUtc: deadlineUtc,
        serverNowUtc: now,
      };
    }

    const myWagerRec = recipientUserId ? this.roundWagers.get(recipientUserId) : undefined;
    const myAnswerRec = recipientUserId ? this.roundAnswers.get(recipientUserId) : undefined;

    return {
      roomId: this.roomId,
      roomCode: this.roomCode,
      gameType: 'TRIVIA',
      mode: this.mode,
      settings: { ...this.settings },
      status: this.status,
      hostUserId: this.hostUserId,
      minPlayers: this.minPlayers,
      maxPlayers: this.maxPlayers,
      players: playersList,
      roundState,
      lastRoundResult: revealSecrets ? this.lastRoundResult : undefined,
      myWager: myWagerRec?.wager,
      mySubmittedAnswer: myAnswerRec?.submittedAnswer,
      myPassed: myAnswerRec?.passed,
      chatHistory: [...this.chatMessages],
    };
  }

  public getSummary(): TriviaRoomSummary {
    return this.getSummaryForUser(undefined);
  }
}

export { TRIVIA_WAGER_PRESETS, TRIVIA_ANSWER_PRESETS };
