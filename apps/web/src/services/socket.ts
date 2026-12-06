import {
  CHESS_DEFAULT_CLOCK_SEC,
  CHESS_DEFAULT_INCREMENT_SEC,
  ChessPieceType,
  ChessVariant,
  ClientToServerEvents,
  DEFAULT_MATH_DIFFICULTY,
  GameLanguage,
  GameMode,
  GameRoomSummary,
  GameTurnState,
  ImpostorSettings,
  MathDifficulty,
  MathOperationMode,
  PlayerInGame,
  RankProgressionDelta,
  ServerToClientEvents,
  SkillType,
  TriviaCategoryId,
  TriviaSettings,
  LyricsCategoryId,
  LyricsRoomSettings,
  NoRepeatCategoryId,
  NoRepeatRoomSettings,
  WordRejectionReason,
} from '@wordchain/shared';
import { io, Socket } from 'socket.io-client';
import { getStoredToken } from './api.js';

export type TypedSocket = Socket<ServerToClientEvents, ClientToServerEvents>;

class SocketService {
  private socket: TypedSocket | null = null;
  private isConnecting: boolean = false;

  public getSocket(): TypedSocket {
    if (!this.socket) {
      this.connect();
    }
    return this.socket!;
  }

  public connect(): TypedSocket {
    if (this.socket && this.socket.connected) {
      return this.socket;
    }

    if (this.isConnecting && this.socket) {
      return this.socket;
    }

    this.isConnecting = true;

    // Connect to server origin or configured remote backend with credentials
    const rawUrl = import.meta.env.VITE_SERVER_URL
      ? import.meta.env.VITE_SERVER_URL
      : (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1'
          ? 'http://localhost:4000'
          : window.location.origin);
    const targetUrl = rawUrl.replace(/\/+$/, '');

    this.socket = io(targetUrl, {
      withCredentials: true,
      auth: (cb) => {
        cb({ token: getStoredToken() });
      },
      autoConnect: true,
      reconnection: true,
      reconnectionAttempts: 10,
      reconnectionDelay: 1000,
      transports: ['websocket', 'polling'],
    });

    this.socket.on('connect', () => {
      this.isConnecting = false;
      console.log('[Socket] Connected to WordChain Real-Time Engine:', this.socket?.id);
    });

    this.socket.on('connect_error', (err) => {
      this.isConnecting = false;
      console.warn('[Socket] Connection failed:', err.message);
    });

    this.socket.on('disconnect', (reason) => {
      this.isConnecting = false;
      console.log('[Socket] Disconnected:', reason);
    });

    return this.socket;
  }

  public disconnect(): void {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
      this.isConnecting = false;
    }
  }

  // Emitters
  public joinQueue(mode: GameMode = 'CASUAL', language: GameLanguage = 'ENGLISH'): void {
    this.getSocket().emit('LOBBY_JOIN_QUEUE', { gameType: 'WORDCHAIN', mode, language });
  }

  public joinMathQueue(
    mode: GameMode = 'CASUAL',
    operationMode: MathOperationMode = 'MIXED',
    difficulty: MathDifficulty = DEFAULT_MATH_DIFFICULTY
  ): void {
    this.getSocket().emit('LOBBY_JOIN_QUEUE', { gameType: 'MATHRACE', mode, operationMode, difficulty });
  }

  public leaveQueue(): void {
    this.getSocket().emit('LOBBY_LEAVE_QUEUE');
  }

  public reconnect(roomId: string): void {
    this.getSocket().emit('ROOM_RECONNECT', { roomId });
  }

  public createPrivateRoom(customTimerSec: number = 15, language: GameLanguage = 'ENGLISH'): void {
    this.getSocket().emit('ROOM_CREATE_PRIVATE', { gameType: 'WORDCHAIN', customTimerSec, language });
  }

  public createMathPrivateRoom(
    operationMode: MathOperationMode = 'MIXED',
    customTimerSec: number = 60,
    difficulty: MathDifficulty = DEFAULT_MATH_DIFFICULTY
  ): void {
    this.getSocket().emit('ROOM_CREATE_PRIVATE', {
      gameType: 'MATHRACE',
      operationMode,
      customTimerSec,
      difficulty,
    });
  }

  public joinRoom(roomCode: string): void {
    this.getSocket().emit('ROOM_JOIN', { roomCode: roomCode.trim().toUpperCase() });
  }

  public leaveRoom(): void {
    this.getSocket().emit('ROOM_LEAVE');
  }

  public toggleReady(isReady: boolean): void {
    this.getSocket().emit('ROOM_READY_TOGGLE', { isReady });
  }

  public addGuestPlayer(): void {
    this.getSocket().emit('ROOM_ADD_GUEST');
  }

  public startMatch(): void {
    this.getSocket().emit('ROOM_START_MATCH');
  }

  public kickPlayer(targetUserId: string): void {
    this.getSocket().emit('ROOM_KICK_PLAYER', { targetUserId });
  }

  public sendChatMessage(text: string): void {
    this.getSocket().emit('ROOM_SEND_CHAT', { text });
  }

  public submitWord(word: string): void {
    this.getSocket().emit('GAME_SUBMIT_WORD', {
      word: word.trim().toUpperCase(),
      clientTimestamp: Date.now(),
    });
  }

  public useSkill(skillId: SkillType): void {
    this.getSocket().emit('GAME_USE_SKILL', { skillId });
  }

  public sendTypingUpdate(inputSuffix: string): void {
    this.getSocket().emit('GAME_TYPING_UPDATE', { inputSuffix });
  }

  public resetRematch(): void {
    this.getSocket().emit('ROOM_RESET_REMATCH');
  }

  public requestSync(): void {
    this.getSocket().emit('GAME_REQUEST_SYNC');
  }

  // MathBlitz Emitters
  public submitMathPick(number: number): void {
    this.getSocket().emit('MATH_SUBMIT_PICK', { number });
  }

  public submitMathAnswer(answer: string): void {
    this.getSocket().emit('MATH_SUBMIT_ANSWER', { answer });
  }

  // Chess Emitters
  public joinChessQueue(
    mode: GameMode = 'CASUAL',
    chessVariant: ChessVariant = '2P',
    clockSec: number = CHESS_DEFAULT_CLOCK_SEC
  ): void {
    this.getSocket().emit('LOBBY_JOIN_QUEUE', { gameType: 'CHESS', mode, chessVariant, clockSec });
  }

  public createChessPrivateRoom(
    chessVariant: ChessVariant = '2P',
    customTimerSec: number = CHESS_DEFAULT_CLOCK_SEC,
    incrementSec: number = CHESS_DEFAULT_INCREMENT_SEC
  ): void {
    this.getSocket().emit('ROOM_CREATE_PRIVATE', {
      gameType: 'CHESS',
      chessVariant,
      customTimerSec,
      incrementSec,
    });
  }

  public sendChessMove(from: string, to: string, promotion?: ChessPieceType): void {
    this.getSocket().emit('CHESS_MAKE_MOVE', { from, to, promotion });
  }

  public resignChess(): void {
    this.getSocket().emit('CHESS_RESIGN');
  }

  // Who Is The Impostor Emitters
  public joinImpostorCasualQueue(): void {
    this.getSocket().emit('LOBBY_JOIN_QUEUE', { gameType: 'IMPOSTOR', mode: 'CASUAL' });
  }

  public createImpostorPrivateRoom(impostorSettings?: Partial<ImpostorSettings>): void {
    this.getSocket().emit('ROOM_CREATE_PRIVATE', {
      gameType: 'IMPOSTOR',
      impostorSettings,
    });
  }

  public updateImpostorSettings(patch: Partial<ImpostorSettings>): void {
    this.getSocket().emit('IMPOSTOR_UPDATE_SETTINGS', patch);
  }

  public readyToVoteImpostor(ready: boolean): void {
    this.getSocket().emit('IMPOSTOR_READY_TO_VOTE', { ready });
  }

  public castImpostorVote(targetUserId: string | 'SKIP'): void {
    this.getSocket().emit('IMPOSTOR_CAST_VOTE', { targetUserId });
  }

  // TriviaLab Emitters
  public joinTriviaQueue(mode: GameMode = 'CASUAL', triviaCategory: TriviaCategoryId = 'MIXED'): void {
    this.getSocket().emit('LOBBY_JOIN_QUEUE', {
      gameType: 'TRIVIA',
      mode,
      triviaCategory,
    });
  }

  public createTriviaPrivateRoom(triviaSettings?: Partial<TriviaSettings>): void {
    this.getSocket().emit('ROOM_CREATE_PRIVATE', {
      gameType: 'TRIVIA',
      triviaSettings,
    });
  }

  public updateTriviaSettings(patch: Partial<TriviaSettings>): void {
    this.getSocket().emit('TRIVIA_UPDATE_SETTINGS', patch);
  }

  public submitTriviaWager(wager: number): void {
    this.getSocket().emit('TRIVIA_SUBMIT_WAGER', { wager });
  }

  public submitTriviaAnswer(answer: string): void {
    this.getSocket().emit('TRIVIA_SUBMIT_ANSWER', { answer });
  }

  public skipTriviaAnswer(): void {
    this.getSocket().emit('TRIVIA_SKIP_ANSWER');
  }

  // Guess The Lyrics Emitters
  public joinLyricsQueue(mode: GameMode = 'CASUAL', lyricsCategory: LyricsCategoryId = 'ALL_RANDOM'): void {
    this.getSocket().emit('LOBBY_JOIN_QUEUE', {
      gameType: 'LYRICS',
      mode,
      lyricsCategory,
    });
  }

  public createLyricsPrivateRoom(lyricsSettings?: Partial<LyricsRoomSettings>): void {
    this.getSocket().emit('ROOM_CREATE_PRIVATE', {
      gameType: 'LYRICS',
      lyricsSettings,
    });
  }

  public updateLyricsSettings(patch: Partial<LyricsRoomSettings>): void {
    this.getSocket().emit('LYRICS_UPDATE_SETTINGS', patch);
  }

  public submitLyricsAnswer(choiceIndex: number): void {
    this.getSocket().emit('LYRICS_SUBMIT_ANSWER', { choiceIndex });
  }

  // Do Not Repeat The Same Word As Mine Emitters
  public joinNoRepeatQueue(mode: GameMode = 'CASUAL', noRepeatCategory: NoRepeatCategoryId = 'ALL'): void {
    this.getSocket().emit('LOBBY_JOIN_QUEUE', {
      gameType: 'NOREPEAT',
      mode,
      noRepeatCategory,
    });
  }

  public createNoRepeatPrivateRoom(noRepeatSettings?: Partial<NoRepeatRoomSettings>): void {
    this.getSocket().emit('ROOM_CREATE_PRIVATE', {
      gameType: 'NOREPEAT',
      noRepeatSettings,
    });
  }

  public updateNoRepeatSettings(patch: Partial<NoRepeatRoomSettings>): void {
    this.getSocket().emit('NOREPEAT_UPDATE_SETTINGS', patch);
  }

  public submitNoRepeatAnswer(answer: string): void {
    this.getSocket().emit('NOREPEAT_SUBMIT_ANSWER', { answer });
  }

  // Voice Chat Emitters
  public sendVoiceSignal(targetUserId: string, signal: any): void {
    this.getSocket().emit('VOICE_SIGNAL', { targetUserId, signal });
  }

  public sendVoiceState(isMuted: boolean, isSpeaking?: boolean): void {
    this.getSocket().emit('VOICE_STATE_UPDATE', { isMuted, isSpeaking });
  }

  public joinVoiceRoom(): void {
    this.getSocket().emit('VOICE_JOIN_ROOM');
  }

  public leaveVoiceRoom(): void {
    this.getSocket().emit('VOICE_LEAVE_ROOM');
  }
}

export const socketService = new SocketService();
