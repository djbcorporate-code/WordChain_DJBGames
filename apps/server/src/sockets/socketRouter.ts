import {
  CHESS_DEFAULT_CLOCK_SEC,
  CHESS_DEFAULT_INCREMENT_SEC,
  ChessRoomSummary,
  ChessVariant,
  ClientToServerEvents,
  DEFAULT_MATH_DIFFICULTY,
  GameLanguage,
  GameRoomSummary,
  GameType,
  IMPOSTOR_MIN_PLAYERS,
  MATH_DIFFICULTY_CONFIGS,
  MATH_RACE_DURATION_SEC,
  MathDifficulty,
  MathRoomSummary,
  PlayerInGame,
  RoomChatMessage,
  ServerToClientEvents,
  TRIVIA_CATEGORY_MAP,
  TriviaCategoryId,
  LYRICS_CATEGORIES,
  LyricsCategoryId,
  NOREPEAT_CATEGORIES,
  NoRepeatCategoryId,
} from '@wordchain/shared';
import { Server, Socket } from 'socket.io';
import { ChessGameRoom, ChessGameRoomCallbacks } from '../game/chess/ChessGameRoom.js';
import { GameRoom, GameRoomCallbacks } from '../game/GameRoom.js';
import { ImpostorGameRoom, ImpostorGameRoomCallbacks } from '../game/impostor/ImpostorGameRoom.js';
import { MathGameRoom, MathGameRoomCallbacks } from '../game/math/MathGameRoom.js';
import { TriviaGameRoom, TriviaGameRoomCallbacks } from '../game/trivia/TriviaGameRoom.js';
import { LyricsGameRoom, LyricsGameRoomCallbacks } from '../game/lyrics/LyricsGameRoom.js';
import { NoRepeatGameRoom, NoRepeatGameRoomCallbacks } from '../game/norepeat/NoRepeatGameRoom.js';
import { AnyGameRoom, RoomManager } from '../game/RoomManager.js';
import { AuthService } from '../modules/auth/auth.service.js';
import { MatchmakingService } from '../modules/matchmaking/MatchmakingService.js';
import { RankingService } from '../modules/ranking/RankingService.js';
import { AuthenticatedSocket } from './socketAuth.js';
import { setIoServer } from './socketRegistry.js';

export function setupSocketRouter(io: Server<ClientToServerEvents, ServerToClientEvents>): void {
  setIoServer(io as any);
  const roomManager = RoomManager.getInstance();
  const matchmakingService = MatchmakingService.getInstance();
  const disconnectTimers = new Map<string, NodeJS.Timeout>();

  function emitRoomStateToRoom(room: AnyGameRoom): void {
    if (room.gameType === 'MATHRACE') {
      io.to(room.roomId).emit('MATH_ROOM_STATE_UPDATE', room.getSummary());
    } else if (room.gameType === 'CHESS') {
      io.to(room.roomId).emit('CHESS_ROOM_STATE_UPDATE', room.getSummary());
    } else if (room.gameType === 'IMPOSTOR') {
      const roomSockets = io.sockets.adapter.rooms.get(room.roomId);
      if (!roomSockets) return;
      for (const socketId of roomSockets) {
        const candidate = io.sockets.sockets.get(socketId) as AuthenticatedSocket | undefined;
        const recipientId = candidate?.data?.user?.userId;
        if (candidate && recipientId) {
          candidate.emit('IMPOSTOR_ROOM_STATE_UPDATE', room.getSummaryForUser(recipientId));
        }
      }
    } else if (room.gameType === 'TRIVIA') {
      const roomSockets = io.sockets.adapter.rooms.get(room.roomId);
      if (!roomSockets) return;
      for (const socketId of roomSockets) {
        const candidate = io.sockets.sockets.get(socketId) as AuthenticatedSocket | undefined;
        const recipientId = candidate?.data?.user?.userId;
        if (candidate && recipientId) {
          candidate.emit('TRIVIA_ROOM_STATE_UPDATE', room.getSummaryForUser(recipientId));
        }
      }
    } else if (room.gameType === 'LYRICS') {
      const roomSockets = io.sockets.adapter.rooms.get(room.roomId);
      if (!roomSockets) return;
      for (const socketId of roomSockets) {
        const candidate = io.sockets.sockets.get(socketId) as AuthenticatedSocket | undefined;
        const recipientId = candidate?.data?.user?.userId;
        if (candidate && recipientId) {
          candidate.emit('LYRICS_ROOM_STATE_UPDATE', room.getSummaryForUser(recipientId));
        }
      }
    } else if (room.gameType === 'NOREPEAT') {
      io.to(room.roomId).emit('NOREPEAT_ROOM_STATE_UPDATE', room.getSummary());
    } else {
      io.to(room.roomId).emit('ROOM_STATE_UPDATE', room.getSummary());
    }
  }

  function emitRoomStateToSocket(socket: AuthenticatedSocket, room: AnyGameRoom): void {
    if (room.gameType === 'MATHRACE') {
      socket.emit('MATH_ROOM_STATE_UPDATE', room.getSummary());
    } else if (room.gameType === 'CHESS') {
      socket.emit('CHESS_ROOM_STATE_UPDATE', room.getSummary());
    } else if (room.gameType === 'IMPOSTOR') {
      socket.emit('IMPOSTOR_ROOM_STATE_UPDATE', room.getSummaryForUser(socket.data.user.userId));
    } else if (room.gameType === 'TRIVIA') {
      socket.emit('TRIVIA_ROOM_STATE_UPDATE', room.getSummaryForUser(socket.data.user.userId));
    } else if (room.gameType === 'LYRICS') {
      socket.emit('LYRICS_ROOM_STATE_UPDATE', room.getSummaryForUser(socket.data.user.userId));
    } else if (room.gameType === 'NOREPEAT') {
      socket.emit('NOREPEAT_ROOM_STATE_UPDATE', room.getSummary());
    } else {
      socket.emit('ROOM_STATE_UPDATE', room.getSummary());
    }
  }

  function emitClearRoomState(socket: AuthenticatedSocket): void {
    socket.emit('ROOM_STATE_UPDATE', null);
    socket.emit('MATH_ROOM_STATE_UPDATE', null);
    socket.emit('CHESS_ROOM_STATE_UPDATE', null);
    socket.emit('IMPOSTOR_ROOM_STATE_UPDATE', null);
    socket.emit('TRIVIA_ROOM_STATE_UPDATE', null);
    socket.emit('LYRICS_ROOM_STATE_UPDATE', null);
    socket.emit('NOREPEAT_ROOM_STATE_UPDATE', null);
  }

  function findSocketInRoom(roomId: string, targetUserId: string): AuthenticatedSocket | undefined {
    const roomSockets = io.sockets.adapter.rooms.get(roomId);
    if (!roomSockets) return undefined;
    for (const socketId of roomSockets) {
      const candidate = io.sockets.sockets.get(socketId) as AuthenticatedSocket | undefined;
      if (candidate?.data?.user?.userId === targetUserId) {
        return candidate;
      }
    }
    return undefined;
  }

  function bindWordRoomCallbacks(room: GameRoom): void {
    const callbacks: GameRoomCallbacks = {
      onStateChange: (summary: GameRoomSummary) => {
        io.to(room.roomId).emit('ROOM_STATE_UPDATE', summary);
      },
      onTurnStart: (turnState) => {
        io.to(room.roomId).emit('GAME_TURN_START', turnState);
      },
      onWordAccepted: (payload) => {
        io.to(room.roomId).emit('GAME_WORD_ACCEPTED', payload);
      },
      onWordRejected: (payload) => {
        io.to(room.roomId).emit('GAME_WORD_REJECTED', {
          word: payload.word,
          reason: payload.reason,
          message: getRejectionMessage(payload.reason, payload.word, room.language),
        });
      },
      onLetterExhausted: (payload) => {
        io.to(room.roomId).emit('GAME_LETTER_EXHAUSTED', payload);
      },
      onSkillActivated: (payload) => {
        io.to(room.roomId).emit('GAME_SKILL_ACTIVATED', payload);
      },
      onSkillRejected: (payload) => {
        io.to(room.roomId).emit('GAME_SKILL_REJECTED', {
          skillId: payload.skillId,
          reason: payload.reason,
          userId: payload.userId,
        });
      },
      onPlayerEliminated: (payload) => {
        io.to(room.roomId).emit('GAME_PLAYER_ELIMINATED', payload);
      },
      onLifeLost: (payload) => {
        io.to(room.roomId).emit('GAME_LIFE_LOST', payload);
      },
      onMatchEnded: async (payload) => {
        try {
          const deltas = await RankingService.settleMatchResults(room.roomId, room);
          io.to(room.roomId).emit('GAME_MATCH_ENDED', {
            winnerId: payload.winnerId,
            standings: payload.standings,
            deltas,
          });
        } catch (err: any) {
          console.error(`[Socket] Error settling match ${room.roomId}:`, err);
          io.to(room.roomId).emit('GAME_MATCH_ENDED', {
            winnerId: payload.winnerId,
            standings: payload.standings,
            deltas: {},
          });
        }
      },
    };

    (room as any).callbacks = callbacks;
  }

  function bindMathRoomCallbacks(room: MathGameRoom): void {
    const callbacks: MathGameRoomCallbacks = {
      onStateChange: (summary: MathRoomSummary) => {
        io.to(room.roomId).emit('MATH_ROOM_STATE_UPDATE', summary);
      },
      onRoundPickStart: (payload) => {
        io.to(room.roomId).emit('MATH_ROUND_PICK_START', payload);
      },
      onPlayerPicked: (payload) => {
        io.to(room.roomId).emit('MATH_PLAYER_PICKED', payload);
      },
      onRoundRaceStart: (payload) => {
        io.to(room.roomId).emit('MATH_ROUND_RACE_START', payload);
      },
      onPlayerSolved: (payload) => {
        io.to(room.roomId).emit('MATH_PLAYER_SOLVED', payload);
      },
      onAnswerRejected: (payload) => {
        const targetSocket = findSocketInRoom(room.roomId, payload.userId);
        targetSocket?.emit('MATH_ANSWER_REJECTED', {
          reason: payload.reason,
          message: payload.message,
          lockedOut: payload.lockedOut,
        });
      },
      onRoundEnded: (payload) => {
        io.to(room.roomId).emit('MATH_ROUND_ENDED', payload);
      },
      onMatchEnded: async (payload) => {
        try {
          const deltas = await RankingService.settleMatchSummary(room.roomId, {
            roomCode: room.roomCode,
            gameType: 'MATHRACE',
            mode: room.mode,
            roundNumber: room.roundNumber,
            createdAt: room.createdAt,
            participants: payload.standings.map((p, idx) => ({
              userId: p.userId,
              tier: p.tier,
              division: p.division,
              placement: p.placement || idx + 1,
              activityCount: p.score,
              eliminatedReason: p.placement === 1 ? 'WINNER' : 'COMPLETED',
            })),
          });
          io.to(room.roomId).emit('MATH_MATCH_ENDED', {
            winnerId: payload.winnerId,
            standings: payload.standings,
            deltas,
          });
        } catch (err: any) {
          console.error(`[Socket] Error settling MathBlitz match ${room.roomId}:`, err);
          io.to(room.roomId).emit('MATH_MATCH_ENDED', {
            winnerId: payload.winnerId,
            standings: payload.standings,
            deltas: {},
          });
        }
      },
    };

    (room as any).callbacks = callbacks;
  }

  function bindChessRoomCallbacks(room: ChessGameRoom): void {
    const callbacks: ChessGameRoomCallbacks = {
      onStateChange: (summary: ChessRoomSummary) => {
        io.to(room.roomId).emit('CHESS_ROOM_STATE_UPDATE', summary);
      },
      onCountdownTick: (payload) => {
        io.to(room.roomId).emit('ROOM_COUNTDOWN_TICK', payload);
      },
      onMoveApplied: (payload) => {
        io.to(room.roomId).emit('CHESS_MOVE_APPLIED', payload);
      },
      onMoveRejected: (payload) => {
        const targetSocket = findSocketInRoom(room.roomId, payload.userId);
        targetSocket?.emit('CHESS_MOVE_REJECTED', {
          reason: payload.reason,
          message: payload.message,
        });
      },
      onPlayerEliminated: (payload) => {
        io.to(room.roomId).emit('CHESS_PLAYER_ELIMINATED', payload);
      },
      onMatchEnded: async (payload) => {
        try {
          const deltas = await RankingService.settleMatchSummary(room.roomId, {
            roomCode: room.roomCode,
            gameType: 'CHESS',
            mode: room.mode,
            roundNumber: room.gameState?.turnCount || 0,
            createdAt: room.createdAt,
            isDraw: payload.isDraw,
            participants: payload.standings.map((p, idx) => ({
              userId: p.userId,
              tier: p.tier,
              division: p.division,
              placement: p.placement || idx + 1,
              activityCount: p.movesPlayed,
              eliminatedReason: p.eliminatedReason || (p.placement === 1 ? 'WINNER' : 'CHECKMATE'),
            })),
          });
          io.to(room.roomId).emit('CHESS_MATCH_ENDED', {
            winnerId: payload.winnerId,
            isDraw: payload.isDraw,
            drawReason: payload.drawReason,
            standings: payload.standings,
            deltas,
          });
        } catch (err: any) {
          console.error(`[Socket] Error settling Chess match ${room.roomId}:`, err);
          io.to(room.roomId).emit('CHESS_MATCH_ENDED', {
            winnerId: payload.winnerId,
            isDraw: payload.isDraw,
            drawReason: payload.drawReason,
            standings: payload.standings,
            deltas: {},
          });
        }
      },
    };

    (room as any).callbacks = callbacks;
  }

  function bindImpostorRoomCallbacks(room: ImpostorGameRoom): void {
    const callbacks: ImpostorGameRoomCallbacks = {
      onStateChange: () => {
        emitRoomStateToRoom(room);
      },
      onCountdownTick: (payload) => {
        io.to(room.roomId).emit('ROOM_COUNTDOWN_TICK', payload);
      },
      onMatchEnded: (payload) => {
        io.to(room.roomId).emit('IMPOSTOR_MATCH_ENDED', payload);
      },
    };
    room.setCallbacks(callbacks);
  }

  function bindTriviaRoomCallbacks(room: TriviaGameRoom): void {
    const callbacks: TriviaGameRoomCallbacks = {
      onStateChange: () => {
        emitRoomStateToRoom(room);
      },
      onCountdownTick: (payload) => {
        io.to(room.roomId).emit('ROOM_COUNTDOWN_TICK', payload);
      },
      onPlayerWagered: (payload) => {
        io.to(room.roomId).emit('TRIVIA_PLAYER_WAGERED', payload);
      },
      onPlayerAnswered: (payload) => {
        io.to(room.roomId).emit('TRIVIA_PLAYER_ANSWERED', payload);
      },
      onRoundEnded: (payload) => {
        io.to(room.roomId).emit('TRIVIA_ROUND_ENDED', payload);
      },
      onMatchEnded: async (payload) => {
        try {
          const deltas = await RankingService.settleMatchSummary(room.roomId, {
            roomCode: room.roomCode,
            gameType: 'TRIVIA',
            mode: room.mode,
            roundNumber: room.roundNumber,
            createdAt: room.createdAt,
            isDraw: payload.isDraw,
            participants: payload.standings.map((p, idx) => ({
              userId: p.userId,
              tier: p.tier,
              division: p.division,
              placement: p.placement || idx + 1,
              activityCount: p.score,
              eliminatedReason: p.placement === 1 ? 'WINNER' : 'COMPLETED',
            })),
          });
          io.to(room.roomId).emit('TRIVIA_MATCH_ENDED', {
            winnerId: payload.winnerId,
            isDraw: payload.isDraw,
            standings: payload.standings,
            deltas,
          });
        } catch (err: any) {
          console.error(`[Socket] Error settling TriviaLab match ${room.roomId}:`, err);
          io.to(room.roomId).emit('TRIVIA_MATCH_ENDED', {
            winnerId: payload.winnerId,
            isDraw: payload.isDraw,
            standings: payload.standings,
            deltas: {},
          });
        }
      },
    };
    room.setCallbacks(callbacks);
  }

  function bindLyricsRoomCallbacks(room: LyricsGameRoom): void {
    const callbacks: LyricsGameRoomCallbacks = {
      onStateChange: () => {
        emitRoomStateToRoom(room);
      },
      onCountdownTick: (payload) => {
        io.to(room.roomId).emit('ROOM_COUNTDOWN_TICK', payload);
      },
      onPlayerAnswered: (payload) => {
        io.to(room.roomId).emit('LYRICS_PLAYER_ANSWERED', payload);
      },
      onRoundEnded: (payload) => {
        io.to(room.roomId).emit('LYRICS_ROUND_ENDED', payload);
      },
      onMatchEnded: async (payload) => {
        try {
          const deltas = await RankingService.settleMatchSummary(room.roomId, {
            roomCode: room.roomCode,
            gameType: 'LYRICS',
            mode: room.mode,
            roundNumber: room.roundNumber,
            createdAt: room.createdAt,
            isDraw: payload.isDraw,
            participants: payload.standings.map((p, idx) => ({
              userId: p.userId,
              tier: p.tier,
              division: p.division,
              placement: p.placement || idx + 1,
              activityCount: p.correctCount,
              eliminatedReason: p.placement === 1 ? 'WINNER' : 'COMPLETED',
            })),
          });
          io.to(room.roomId).emit('LYRICS_MATCH_ENDED', {
            winnerId: payload.winnerId,
            isDraw: payload.isDraw,
            standings: payload.standings,
            deltas,
          });
        } catch (err: any) {
          console.error(`[Socket] Error settling Guess The Lyrics match ${room.roomId}:`, err);
          io.to(room.roomId).emit('LYRICS_MATCH_ENDED', {
            winnerId: payload.winnerId,
            isDraw: payload.isDraw,
            standings: payload.standings,
            deltas: {},
          });
        }
      },
    };
    room.setCallbacks(callbacks);
  }

  function bindNoRepeatRoomCallbacks(room: NoRepeatGameRoom): void {
    const callbacks: NoRepeatGameRoomCallbacks = {
      onStateChange: () => {
        emitRoomStateToRoom(room);
      },
      onCountdownTick: (secondsLeft) => {
        io.to(room.roomId).emit('ROOM_COUNTDOWN_TICK', { remainingSec: secondsLeft });
      },
      onPlayerLocked: (userId) => {
        io.to(room.roomId).emit('NOREPEAT_PLAYER_LOCKED', { userId });
      },
      onRoundEnded: (payload) => {
        io.to(room.roomId).emit('NOREPEAT_ROUND_ENDED', payload);
      },
      onMatchEnd: async (winnerId, standings, roundHistory, isDraw) => {
        try {
          const deltas = await RankingService.settleMatchSummary(room.roomId, {
            roomCode: room.roomCode,
            gameType: 'NOREPEAT',
            mode: room.mode,
            roundNumber: roundHistory.length,
            createdAt: room.createdAt,
            isDraw,
            participants: standings.map((p, idx) => ({
              userId: p.userId,
              tier: p.tier,
              division: p.division,
              placement: p.placement || idx + 1,
              activityCount: p.levelsSurvived,
              eliminatedReason: p.placement === 1 ? 'WINNER' : p.isAlive ? 'COMPLETED' : 'NO_LIVES',
            })),
          });
          io.to(room.roomId).emit('NOREPEAT_MATCH_ENDED', {
            winnerId,
            isDraw,
            standings,
            deltas,
            roundHistory,
          });
        } catch (err: any) {
          console.error(`[Socket] Error settling NoRepeat match ${room.roomId}:`, err);
          io.to(room.roomId).emit('NOREPEAT_MATCH_ENDED', {
            winnerId,
            isDraw,
            standings,
            deltas: {},
            roundHistory,
          });
        }
      },
    };
    room.setCallbacks(callbacks);
  }

  function bindRoomCallbacks(room: AnyGameRoom): void {
    if (room.gameType === 'MATHRACE') {
      bindMathRoomCallbacks(room);
    } else if (room.gameType === 'CHESS') {
      bindChessRoomCallbacks(room);
    } else if (room.gameType === 'IMPOSTOR') {
      bindImpostorRoomCallbacks(room);
    } else if (room.gameType === 'TRIVIA') {
      bindTriviaRoomCallbacks(room);
    } else if (room.gameType === 'LYRICS') {
      bindLyricsRoomCallbacks(room);
    } else if (room.gameType === 'NOREPEAT') {
      bindNoRepeatRoomCallbacks(room);
    } else {
      bindWordRoomCallbacks(room);
    }
  }

  // Initialize Matchmaking with Socket broadcaster
  matchmakingService.initialize(io, bindRoomCallbacks);

  io.on('connection', (rawSocket: Socket) => {
    const socket = rawSocket as AuthenticatedSocket;
    const user = socket.data.user;

    console.log(`[Socket] Scholar connected: ${user.username} (${user.userId}) [socketId: ${socket.id}]`);

    // AUTO-RECONNECT CHECK: If user was disconnected from an active match, clear timeout and re-attach!
    const activeRooms = roomManager.getAllRooms();
    for (const room of activeRooms) {
      if (room.status === 'IN_PROGRESS') {
        const player = room.players.get(user.userId);
        const canReconnect =
          room.gameType === 'MATHRACE' ||
          room.gameType === 'CHESS' ||
          room.gameType === 'IMPOSTOR' ||
          room.gameType === 'TRIVIA' ||
          room.gameType === 'LYRICS' ||
          room.gameType === 'NOREPEAT'
            ? Boolean(player && player.isDisconnected)
            : Boolean(player && (player as PlayerInGame).isAlive && player.isDisconnected);

        if (player && canReconnect) {
          const pendingTimer = disconnectTimers.get(user.userId);
          if (pendingTimer) {
            clearTimeout(pendingTimer);
            disconnectTimers.delete(user.userId);
          }

          player.isDisconnected = false;
          player.disconnectedAt = undefined;
          socket.join(room.roomId);
          socket.data.roomId = room.roomId;

          emitRoomStateToSocket(socket, room);
          if (room.gameType === 'WORDCHAIN') {
            const wordTurn = room.getSummary().turnState;
            if (wordTurn) {
              socket.emit('GAME_TURN_START', wordTurn);
            }
          }
          emitRoomStateToRoom(room);
          console.log(`[Socket] Auto-reconnected disconnected scholar: ${user.username} to room ${room.roomCode}`);
          break;
        }
      }
    }

    // MATCHMAKING: JOIN QUEUE (Casual / Ranked)
    socket.on('LOBBY_JOIN_QUEUE', async (payload) => {
      try {
        const gameType: GameType =
          payload?.gameType === 'MATHRACE'
            ? 'MATHRACE'
            : payload?.gameType === 'CHESS'
            ? 'CHESS'
            : payload?.gameType === 'IMPOSTOR'
            ? 'IMPOSTOR'
            : payload?.gameType === 'TRIVIA'
            ? 'TRIVIA'
            : payload?.gameType === 'LYRICS'
            ? 'LYRICS'
            : payload?.gameType === 'NOREPEAT'
            ? 'NOREPEAT'
            : 'WORDCHAIN';
        const mode = payload?.mode || 'CASUAL';
        const language = payload?.language || 'ENGLISH';
        const operationMode = payload?.operationMode || 'MIXED';
        const requestedDiff = payload?.difficulty;
        const difficulty: MathDifficulty =
          requestedDiff && requestedDiff in MATH_DIFFICULTY_CONFIGS ? requestedDiff : DEFAULT_MATH_DIFFICULTY;
        const requestedVariant = payload?.chessVariant;
        const chessVariant: ChessVariant =
          requestedVariant && ['2P', '3P', '4P'].includes(requestedVariant) ? requestedVariant : '2P';
        const clockSec = payload?.clockSec || CHESS_DEFAULT_CLOCK_SEC;
        const rawTriviaCat = payload?.triviaCategory;
        const triviaCategory: TriviaCategoryId =
          rawTriviaCat === 'MIXED' || (rawTriviaCat && rawTriviaCat in TRIVIA_CATEGORY_MAP)
            ? rawTriviaCat
            : 'MIXED';
        const validLyricsCats = new Set<string>(['ALL_RANDOM', ...LYRICS_CATEGORIES.map((c) => c.id)]);
        const rawLyricsCat = payload?.lyricsCategory;
        const lyricsCategory: LyricsCategoryId =
          rawLyricsCat && validLyricsCats.has(rawLyricsCat) ? rawLyricsCat : 'ALL_RANDOM';
        const validNoRepeatCats = new Set<string>(['ALL', ...NOREPEAT_CATEGORIES.map((c) => c.id)]);
        const rawNoRepeatCat = payload?.noRepeatCategory;
        const noRepeatCategory: NoRepeatCategoryId =
          rawNoRepeatCat && validNoRepeatCats.has(rawNoRepeatCat) ? rawNoRepeatCat : 'ALL';

        const fullUser = await AuthService.getFullUserProfile(user.userId).catch(() => ({
          id: user.userId,
          username: user.username,
          currentRank: { tier: 'NURSERY' as const, division: 3, hiddenMmr: 1000 },
          gameRanks: undefined,
          profile: { avatarId: 'avatar_default_01' },
        }));

        const gameRank =
          gameType === 'IMPOSTOR'
            ? fullUser.currentRank
            : fullUser.gameRanks?.[gameType] || fullUser.currentRank;

        const playerInfo: PlayerInGame = {
          userId: user.userId,
          username: user.username,
          avatarId: fullUser.profile.avatarId,
          tier: gameRank.tier,
          division: gameRank.division,
          lives: 3,
          isAlive: true,
          isReady: true,
          wordsSubmitted: 0,
          isDisconnected: false,
        };

        await matchmakingService.enqueue(
          user,
          socket,
          playerInfo,
          mode,
          (gameRank as any).hiddenMmr || 1000,
          language,
          gameType,
          operationMode,
          difficulty,
          chessVariant,
          clockSec,
          triviaCategory,
          lyricsCategory,
          noRepeatCategory
        );
      } catch (err: any) {
        socket.emit('SOCKET_ERROR', { code: 'QUEUE_FAILED', message: err.message });
      }
    });

    // MATCHMAKING: LEAVE QUEUE
    socket.on('LOBBY_LEAVE_QUEUE', () => {
      matchmakingService.dequeue(user.userId);
    });

    // CREATE PRIVATE ROOM
    socket.on('ROOM_CREATE_PRIVATE', async (payload) => {
      try {
        // Guard: Prevent users from making another room unless the creator leaves the room
        const currentRoomId = socket.data.roomId;
        if (currentRoomId) {
          const currentRoom = roomManager.getRoom(currentRoomId);
          if (currentRoom && currentRoom.mode === 'PRIVATE') {
            if (currentRoom.hostUserId !== user.userId && currentRoom.players.has(currentRoom.hostUserId)) {
              socket.emit('SOCKET_ERROR', {
                code: 'CANNOT_CREATE_ROOM',
                message: 'You cannot create another room while the room creator is active in your current room.',
              });
              return;
            }
          }
        }

        const gameType: GameType =
          payload?.gameType === 'MATHRACE'
            ? 'MATHRACE'
            : payload?.gameType === 'CHESS'
            ? 'CHESS'
            : payload?.gameType === 'IMPOSTOR'
            ? 'IMPOSTOR'
            : payload?.gameType === 'TRIVIA'
            ? 'TRIVIA'
            : payload?.gameType === 'LYRICS'
            ? 'LYRICS'
            : payload?.gameType === 'NOREPEAT'
            ? 'NOREPEAT'
            : 'WORDCHAIN';

        const fullUser = await AuthService.getFullUserProfile(user.userId).catch(() => ({
          id: user.userId,
          username: user.username,
          currentRank: { tier: 'NURSERY' as const, division: 3 },
          gameRanks: undefined,
          profile: { avatarId: 'avatar_default_01' },
        }));

        const gameRank =
          gameType === 'IMPOSTOR'
            ? fullUser.currentRank
            : fullUser.gameRanks?.[gameType] || fullUser.currentRank;

        if (gameType === 'NOREPEAT') {
          const noRepeatRoom = roomManager.createNoRepeatRoom({
            mode: 'PRIVATE',
            hostUserId: user.userId,
            settings: payload?.noRepeatSettings,
          });

          bindRoomCallbacks(noRepeatRoom);
          noRepeatRoom.addPlayer({
            userId: user.userId,
            username: user.username,
            avatarId: fullUser.profile.avatarId,
            tier: gameRank.tier,
            division: gameRank.division,
            isReady: true,
          });

          socket.join(noRepeatRoom.roomId);
          socket.data.roomId = noRepeatRoom.roomId;
          emitRoomStateToRoom(noRepeatRoom);
          console.log(
            `[Socket] Do Not Repeat private room created: ${noRepeatRoom.roomCode} (${noRepeatRoom.roomId}) by ${user.username}`
          );
          return;
        }

        if (gameType === 'LYRICS') {
          const lyricsRoom = roomManager.createLyricsRoom({
            mode: 'PRIVATE',
            hostUserId: user.userId,
            settings: payload?.lyricsSettings,
          });

          bindRoomCallbacks(lyricsRoom);
          lyricsRoom.addPlayer({
            userId: user.userId,
            username: user.username,
            avatarId: fullUser.profile.avatarId,
            tier: gameRank.tier,
            division: gameRank.division,
            isReady: true,
          });

          socket.join(lyricsRoom.roomId);
          socket.data.roomId = lyricsRoom.roomId;
          emitRoomStateToRoom(lyricsRoom);
          console.log(
            `[Socket] Guess The Lyrics private room created: ${lyricsRoom.roomCode} (${lyricsRoom.roomId}) by ${user.username}`
          );
          return;
        }

        if (gameType === 'TRIVIA') {
          const triviaRoom = roomManager.createTriviaRoom({
            mode: 'PRIVATE',
            hostUserId: user.userId,
            settings: payload?.triviaSettings,
          });

          bindRoomCallbacks(triviaRoom);
          triviaRoom.addPlayer({
            userId: user.userId,
            username: user.username,
            avatarId: fullUser.profile.avatarId,
            tier: gameRank.tier,
            division: gameRank.division,
            isReady: true,
          });

          socket.join(triviaRoom.roomId);
          socket.data.roomId = triviaRoom.roomId;
          emitRoomStateToRoom(triviaRoom);
          console.log(
            `[Socket] TriviaLab private room created: ${triviaRoom.roomCode} (${triviaRoom.roomId}) by ${user.username}`
          );
          return;
        }

        if (gameType === 'IMPOSTOR') {
          const impostorRoom = roomManager.createImpostorRoom({
            mode: 'PRIVATE',
            hostUserId: user.userId,
            settings: payload?.impostorSettings,
          });

          bindRoomCallbacks(impostorRoom);
          impostorRoom.addPlayer({
            userId: user.userId,
            username: user.username,
            avatarId: fullUser.profile.avatarId,
            isReady: true,
          });

          socket.join(impostorRoom.roomId);
          socket.data.roomId = impostorRoom.roomId;
          emitRoomStateToRoom(impostorRoom);
          console.log(
            `[Socket] Impostor private room created: ${impostorRoom.roomCode} (${impostorRoom.roomId}) by ${user.username}`
          );
          return;
        }

        if (gameType === 'CHESS') {
          const requestedVariant = payload?.chessVariant;
          const variant: ChessVariant =
            requestedVariant && ['2P', '3P', '4P'].includes(requestedVariant) ? requestedVariant : '2P';
          const chessRoom = roomManager.createChessRoom({
            mode: 'PRIVATE',
            variant,
            clockSec: payload?.customTimerSec || CHESS_DEFAULT_CLOCK_SEC,
            incrementSec: payload?.incrementSec ?? CHESS_DEFAULT_INCREMENT_SEC,
            hostUserId: user.userId,
          });

          bindRoomCallbacks(chessRoom);
          chessRoom.addPlayer({
            userId: user.userId,
            username: user.username,
            avatarId: fullUser.profile.avatarId,
            tier: gameRank.tier,
            division: gameRank.division,
            isReady: true,
          });

          socket.join(chessRoom.roomId);
          socket.data.roomId = chessRoom.roomId;
          emitRoomStateToRoom(chessRoom);
          console.log(`[Socket] Chess (${variant}) private room created: ${chessRoom.roomCode} (${chessRoom.roomId}) by ${user.username}`);
          return;
        }

        if (gameType === 'MATHRACE') {
          const requestedDiff = payload?.difficulty;
          const difficulty: MathDifficulty =
            requestedDiff && requestedDiff in MATH_DIFFICULTY_CONFIGS ? requestedDiff : DEFAULT_MATH_DIFFICULTY;
          const mathRoom = roomManager.createMathRoom({
            mode: 'PRIVATE',
            operationMode: payload?.operationMode || 'MIXED',
            difficulty,
            hostUserId: user.userId,
            maxPlayers: 6,
            raceDurationSec: payload?.customTimerSec || MATH_RACE_DURATION_SEC,
          });

          bindRoomCallbacks(mathRoom);
          mathRoom.addPlayer({
            userId: user.userId,
            username: user.username,
            avatarId: fullUser.profile.avatarId,
            tier: gameRank.tier,
            division: gameRank.division,
            isReady: true,
          });

          socket.join(mathRoom.roomId);
          socket.data.roomId = mathRoom.roomId;
          emitRoomStateToRoom(mathRoom);
          console.log(`[Socket] MathBlitz private room created: ${mathRoom.roomCode} (${mathRoom.roomId}) by ${user.username}`);
          return;
        }

        const room = roomManager.createRoom({
          mode: 'PRIVATE',
          language: payload?.language || 'MIXED',
          hostUserId: user.userId,
          startTimerSec: payload?.customTimerSec || 15,
        });

        bindRoomCallbacks(room);

        const hostPlayer: PlayerInGame = {
          userId: user.userId,
          username: user.username,
          avatarId: fullUser.profile.avatarId,
          tier: gameRank.tier,
          division: gameRank.division,
          lives: 3,
          isAlive: true,
          isReady: true,
          wordsSubmitted: 0,
          isDisconnected: false,
        };

        room.addPlayer(hostPlayer);
        socket.join(room.roomId);
        socket.data.roomId = room.roomId;

        io.to(room.roomId).emit('ROOM_STATE_UPDATE', room.getSummary());
        console.log(`[Socket] Room created: ${room.roomCode} (${room.roomId}) by ${user.username}`);
      } catch (err: any) {
        socket.emit('SOCKET_ERROR', { code: 'ROOM_CREATE_FAILED', message: err.message });
      }
    });

    // JOIN ROOM BY CODE
    socket.on('ROOM_JOIN', async ({ roomCode }) => {
      if (!roomCode || typeof roomCode !== 'string') {
        socket.emit('SOCKET_ERROR', { code: 'INVALID_ROOM_CODE', message: 'Room code must be a valid code.' });
        return;
      }
      try {
        const room = roomManager.getRoomByCode(roomCode);
        if (!room) {
          socket.emit('SOCKET_ERROR', { code: 'ROOM_NOT_FOUND', message: `No active room found with code '${roomCode}'` });
          return;
        }

        if (room.status !== 'WAITING') {
          socket.emit('SOCKET_ERROR', { code: 'ROOM_IN_PROGRESS', message: 'This match has already started.' });
          return;
        }

        const maxCap = room.maxPlayers || 8;
        if (room.players.size >= maxCap) {
          socket.emit('SOCKET_ERROR', { code: 'ROOM_FULL', message: `Room has reached maximum capacity (${maxCap} players).` });
          return;
        }

        const fullUser = await AuthService.getFullUserProfile(user.userId).catch(() => ({
          id: user.userId,
          username: user.username,
          currentRank: { tier: 'NURSERY' as const, division: 3 },
          gameRanks: undefined,
          profile: { avatarId: 'avatar_default_01' },
        }));

        const gameRank =
          room.gameType === 'IMPOSTOR'
            ? fullUser.currentRank
            : fullUser.gameRanks?.[room.gameType] || fullUser.currentRank;

        let added = false;
        if (room.gameType === 'IMPOSTOR') {
          added = room.addPlayer({
            userId: user.userId,
            username: user.username,
            avatarId: fullUser.profile.avatarId,
            isReady: false,
          });
        } else if (
          room.gameType === 'MATHRACE' ||
          room.gameType === 'CHESS' ||
          room.gameType === 'TRIVIA' ||
          room.gameType === 'LYRICS' ||
          room.gameType === 'NOREPEAT'
        ) {
          added = room.addPlayer({
            userId: user.userId,
            username: user.username,
            avatarId: fullUser.profile.avatarId,
            tier: gameRank.tier,
            division: gameRank.division,
            isReady: false,
          });
        } else {
          const joiningPlayer: PlayerInGame = {
            userId: user.userId,
            username: user.username,
            avatarId: fullUser.profile.avatarId,
            tier: gameRank.tier,
            division: gameRank.division,
            lives: 3,
            isAlive: true,
            isReady: false,
            wordsSubmitted: 0,
            isDisconnected: false,
          };
          added = room.addPlayer(joiningPlayer);
          if (added) {
            io.to(room.roomId).emit('ROOM_PLAYER_JOINED', { player: joiningPlayer });
          }
        }

        if (!added) {
          socket.emit('SOCKET_ERROR', { code: 'JOIN_FAILED', message: 'Could not join room.' });
          return;
        }

        bindRoomCallbacks(room);

        socket.join(room.roomId);
        socket.data.roomId = room.roomId;

        // System chat notification for joined player
        const joinMsg: RoomChatMessage = {
          id: `sys-join-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
          roomId: room.roomId,
          userId: 'system',
          username: 'System',
          text: `${user.username} joined the lobby.`,
          timestamp: Date.now(),
          isSystem: true,
        };
        room.addChatMessage(joinMsg);
        io.to(room.roomId).emit('ROOM_CHAT_MESSAGE', joinMsg);
        emitRoomStateToRoom(room);
        console.log(`[Socket] ${user.username} joined ${room.gameType} room ${room.roomCode}`);
      } catch (err: any) {
        socket.emit('SOCKET_ERROR', { code: 'ROOM_JOIN_ERROR', message: err.message });
      }
    });

    // TOGGLE READY STATUS
    socket.on('ROOM_READY_TOGGLE', ({ isReady }) => {
      const roomId = socket.data.roomId;
      if (!roomId) return;

      const room = roomManager.getRoom(roomId);
      if (!room) return;

      room.setPlayerReady(user.userId, isReady);

      // System chat notification for ready status
      const readyMsg: RoomChatMessage = {
        id: `sys-ready-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
        roomId: room.roomId,
        userId: 'system',
        username: 'System',
        text: `${user.username} is ${isReady ? 'Ready' : 'not ready'}.`,
        timestamp: Date.now(),
        isSystem: true,
      };
      room.addChatMessage(readyMsg);
      io.to(room.roomId).emit('ROOM_CHAT_MESSAGE', readyMsg);
      emitRoomStateToRoom(room);
    });

    // ADD GUEST SCHOLAR (Host Only, Private Rooms)
    socket.on('ROOM_ADD_GUEST', () => {
      const roomId = socket.data.roomId;
      if (!roomId) return;

      const room = roomManager.getRoom(roomId);
      if (!room || room.status !== 'WAITING') return;

      if (room.hostUserId !== user.userId) {
        socket.emit('SOCKET_ERROR', { code: 'FORBIDDEN', message: 'Only the host can add guest players.' });
        return;
      }

      if (room.gameType === 'IMPOSTOR') {
        socket.emit('SOCKET_ERROR', {
          code: 'BOTS_NOT_ALLOWED',
          message: 'Who Is The Impostor is for real human players only — AI bots cannot join.',
        });
        return;
      }

      const maxCap = room.maxPlayers || 8;
      if (room.players.size >= maxCap) {
        socket.emit('SOCKET_ERROR', { code: 'ROOM_FULL', message: `Room has reached maximum capacity of ${maxCap} players.` });
        return;
      }

      const guestNames =
        room.gameType === 'LYRICS'
          ? ['OPM_King', 'MusicLover', 'Vinyl_80s', 'QueenFan', 'VevoStar', 'BalladBot', 'KaraokePro']
          : ['Guest_Hypatia', 'Guest_Aristotle', 'Guest_Curie', 'Guest_Newton', 'Guest_Tesla', 'Guest_Ada', 'Guest_Pascal'];
      const guestIndex = room.players.size;
      const guestUsername = `${guestNames[guestIndex % guestNames.length]}_${Math.floor(100 + Math.random() * 900)}`;

      if (
        room.gameType === 'MATHRACE' ||
        room.gameType === 'CHESS' ||
        room.gameType === 'TRIVIA' ||
        room.gameType === 'LYRICS' ||
        room.gameType === 'NOREPEAT'
      ) {
        room.addPlayer({
          userId: `guest-bot-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
          username: guestUsername,
          avatarId: `avatar_0${(guestIndex % 4) + 1}`,
          tier: 'NURSERY',
          division: 3,
          isReady: true,
        });
      } else {
        const guestPlayer: PlayerInGame = {
          userId: `guest-bot-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
          username: guestUsername,
          avatarId: `avatar_0${(guestIndex % 4) + 1}`,
          tier: 'NURSERY',
          division: 3,
          lives: 3,
          isAlive: true,
          isReady: true,
          wordsSubmitted: 0,
          isDisconnected: false,
        };
        room.addPlayer(guestPlayer);
        io.to(room.roomId).emit('ROOM_PLAYER_JOINED', { player: guestPlayer });
      }

      emitRoomStateToRoom(room);
      console.log(`[Socket] Host ${user.username} added guest player ${guestUsername} to room ${room.roomCode}`);
    });

    // START MATCH (Host Only)
    socket.on('ROOM_START_MATCH', () => {
      const roomId = socket.data.roomId;
      if (!roomId) return;

      const room = roomManager.getRoom(roomId);
      if (!room) return;

      if (room.hostUserId !== user.userId) {
        socket.emit('SOCKET_ERROR', { code: 'FORBIDDEN', message: 'Only the host can start the match.' });
        return;
      }

      const requiredPlayers =
        room.gameType === 'CHESS'
          ? room.maxPlayers
          : room.gameType === 'IMPOSTOR'
          ? IMPOSTOR_MIN_PLAYERS
          : 2;
      if (room.players.size < requiredPlayers) {
        socket.emit('SOCKET_ERROR', {
          code: 'NOT_ENOUGH_PLAYERS',
          message:
            room.gameType === 'CHESS'
              ? `${room.variant} Chess requires ${requiredPlayers} seated players (invite friends or add AI bots).`
              : room.gameType === 'IMPOSTOR'
              ? `Who Is The Impostor requires at least ${IMPOSTOR_MIN_PLAYERS} human agents to launch.`
              : 'At least 2 players are required to start.',
        });
        return;
      }

      let allReady = true;
      for (const p of room.players.values()) {
        if (!p.isReady) {
          allReady = false;
          break;
        }
      }
      if (!allReady) {
        socket.emit('SOCKET_ERROR', { code: 'PLAYERS_NOT_READY', message: 'All scholars must be marked Ready before starting.' });
        return;
      }

      room.startMatch();
    });

    // KICK SCHOLAR (Host Only, Private Rooms)
    socket.on('ROOM_KICK_PLAYER', ({ targetUserId }) => {
      const roomId = socket.data.roomId;
      if (!roomId) return;

      const room = roomManager.getRoom(roomId);
      if (!room) return;

      if (room.hostUserId !== user.userId) {
        socket.emit('SOCKET_ERROR', { code: 'FORBIDDEN', message: 'Only the host can kick players.' });
        return;
      }

      if (user.userId === targetUserId) {
        socket.emit('SOCKET_ERROR', { code: 'INVALID_ACTION', message: 'You cannot kick yourself.' });
        return;
      }

      const { success, error, kickedPlayer } = room.kickPlayer(user.userId, targetUserId);
      if (!success || !kickedPlayer) {
        socket.emit('SOCKET_ERROR', { code: 'KICK_FAILED', message: error || 'Failed to kick player.' });
        return;
      }

      // Find the target socket and notify them they were kicked
      for (const [, s] of io.sockets.sockets) {
        const sUser = (s.data as any)?.user;
        if (sUser?.userId === targetUserId) {
          s.leave(room.roomId);
          delete s.data.roomId;
          s.emit('ROOM_KICKED', { reason: `You were kicked from room ${room.roomCode} by the host.` });
          emitClearRoomState(s as AuthenticatedSocket);
        }
      }

      // Notify voice peers
      io.to(room.roomId).emit('VOICE_PEER_LEFT', { userId: targetUserId });

      // Notify remaining players in the room
      io.to(room.roomId).emit('ROOM_PLAYER_LEFT', { userId: targetUserId });
      emitRoomStateToRoom(room);

      // Broadcast system chat message to the room
      const systemMsg: RoomChatMessage = {
        id: `sys-kick-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
        roomId: room.roomId,
        userId: 'system',
        username: 'System',
        text: `${kickedPlayer.username} was kicked from the room by the host.`,
        timestamp: Date.now(),
        isSystem: true,
      };
      room.addChatMessage(systemMsg);
      io.to(room.roomId).emit('ROOM_CHAT_MESSAGE', systemMsg);

      console.log(`[Socket] Host ${user.username} kicked ${kickedPlayer.username} from room ${room.roomCode}`);
    });

    // SEND IN-ROOM CHAT MESSAGE
    socket.on('ROOM_SEND_CHAT', ({ text }) => {
      const roomId = socket.data.roomId;
      if (!roomId) return;

      const room = roomManager.getRoom(roomId);
      if (!room) return;

      const player = room.players.get(user.userId);
      if (!player) return;

      if (room.gameType === 'IMPOSTOR' && !room.canSendPublicChat(user.userId)) {
        socket.emit('SOCKET_ERROR', {
          code: 'EJECTED_SILENCED',
          message: 'Ejected agents are silenced until the mission ends.',
        });
        return;
      }

      if (!text || typeof text !== 'string') return;
      const trimmed = text.trim().slice(0, 200);
      if (!trimmed) return;

      const chatMsg: RoomChatMessage = {
        id: `chat-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
        roomId: room.roomId,
        userId: user.userId,
        username: user.username,
        avatarId: player.avatarId,
        text: trimmed,
        timestamp: Date.now(),
        isSystem: false,
      };

      room.addChatMessage(chatMsg);
      io.to(room.roomId).emit('ROOM_CHAT_MESSAGE', chatMsg);
    });

    // SUBMIT WORD
    socket.on('GAME_SUBMIT_WORD', ({ word, clientTimestamp }) => {
      if (!word || typeof word !== 'string' || !word.trim()) {
        return;
      }
      const roomId = socket.data.roomId;
      if (!roomId) return;

      const room = roomManager.getWordRoom(roomId);
      if (!room) return;

      room.submitWord(user.userId, word, clientTimestamp);
    });

    // USE SKILL
    socket.on('GAME_USE_SKILL', ({ skillId }) => {
      const roomId = socket.data.roomId;
      if (!roomId) return;

      const room = roomManager.getWordRoom(roomId);
      if (!room) return;

      room.useSkill(user.userId, skillId);
    });

    // REAL-TIME TYPING BROADCAST (Roblox style peer typing sync)
    socket.on('GAME_TYPING_UPDATE', ({ inputSuffix }) => {
      const roomId = socket.data.roomId;
      if (!roomId) return;

      const room = roomManager.getWordRoom(roomId);
      if (!room || room.status !== 'IN_PROGRESS') return;

      const activeUserId = room.getActivePlayerId();
      if (activeUserId === user.userId) {
        socket.to(room.roomId).emit('GAME_PLAYER_TYPING', {
          userId: user.userId,
          inputSuffix: typeof inputSuffix === 'string' ? inputSuffix.slice(0, 46) : '',
        });
      }
    });

    // MATHBLITZ: SUBMIT RANDOM NUMBER PICK WITHIN ROOM DIFFICULTY RANGE
    socket.on('MATH_SUBMIT_PICK', ({ number }) => {
      const roomId = socket.data.roomId;
      if (!roomId || typeof number !== 'number') return;

      const room = roomManager.getMathRoom(roomId);
      if (!room) return;

      room.submitPick(user.userId, number);
    });

    // MATHBLITZ: SUBMIT EQUATION ANSWER
    socket.on('MATH_SUBMIT_ANSWER', ({ answer }) => {
      if (typeof answer !== 'string' || !answer.trim()) return;
      const roomId = socket.data.roomId;
      if (!roomId) return;

      const room = roomManager.getMathRoom(roomId);
      if (!room) return;

      room.submitAnswer(user.userId, answer);
    });

    // CHESS: MAKE MOVE
    socket.on('CHESS_MAKE_MOVE', ({ from, to, promotion }) => {
      if (typeof from !== 'string' || typeof to !== 'string') return;
      const roomId = socket.data.roomId;
      if (!roomId) return;

      const room = roomManager.getChessRoom(roomId);
      if (!room) return;

      room.submitMove(user.userId, { from, to, promotion });
    });

    // CHESS: RESIGN
    socket.on('CHESS_RESIGN', () => {
      const roomId = socket.data.roomId;
      if (!roomId) return;

      const room = roomManager.getChessRoom(roomId);
      if (!room) return;

      room.resignPlayer(user.userId, 'RESIGN');
    });

    // WHO IS THE IMPOSTOR: LIVE HOST SETUP SETTINGS
    socket.on('IMPOSTOR_UPDATE_SETTINGS', (patch) => {
      const roomId = socket.data.roomId;
      if (!roomId || !patch || typeof patch !== 'object') return;

      const room = roomManager.getImpostorRoom(roomId);
      if (!room) return;

      const result = room.updateSettings(user.userId, patch);
      if (!result.ok) {
        socket.emit('SOCKET_ERROR', {
          code: 'SETTINGS_REJECTED',
          message: result.error || 'Could not update Impostor lobby settings.',
        });
      }
    });

    // WHO IS THE IMPOSTOR: READY TO VOTE FAST-FORWARD
    socket.on('IMPOSTOR_READY_TO_VOTE', ({ ready }) => {
      const roomId = socket.data.roomId;
      if (!roomId) return;

      const room = roomManager.getImpostorRoom(roomId);
      if (!room) return;

      room.setReadyToVote(user.userId, Boolean(ready));
    });

    // WHO IS THE IMPOSTOR: CAST VOTE
    socket.on('IMPOSTOR_CAST_VOTE', ({ targetUserId }) => {
      if (typeof targetUserId !== 'string' || !targetUserId.trim()) return;
      const roomId = socket.data.roomId;
      if (!roomId) return;

      const room = roomManager.getImpostorRoom(roomId);
      if (!room) return;

      const result = room.castVote(user.userId, targetUserId);
      if (!result.ok) {
        socket.emit('SOCKET_ERROR', {
          code: 'VOTE_REJECTED',
          message: result.error || 'Could not record your vote.',
        });
      }
    });

    // TRIVIALAB: LIVE HOST SETTINGS UPDATE
    socket.on('TRIVIA_UPDATE_SETTINGS', (patch) => {
      const roomId = socket.data.roomId;
      if (!roomId || !patch || typeof patch !== 'object') return;

      const room = roomManager.getTriviaRoom(roomId);
      if (!room) return;

      const updated = room.updateSettings(user.userId, patch);
      if (!updated) {
        socket.emit('SOCKET_ERROR', {
          code: 'SETTINGS_REJECTED',
          message: 'Only the host can update TriviaLab settings while in the lobby.',
        });
      }
    });

    // TRIVIALAB: SUBMIT 1–10 WAGER
    socket.on('TRIVIA_SUBMIT_WAGER', ({ wager }) => {
      if (typeof wager !== 'number') return;
      const roomId = socket.data.roomId;
      if (!roomId) return;

      const room = roomManager.getTriviaRoom(roomId);
      if (!room) return;

      const result = room.submitWager(user.userId, wager);
      if (!result.accepted) {
        socket.emit('SOCKET_ERROR', {
          code: result.reason || 'WAGER_REJECTED',
          message:
            result.reason === 'WAGER_ALREADY_USED'
              ? 'You already spent that point chip in an earlier round.'
              : 'Could not lock your wager right now.',
        });
      }
    });

    // TRIVIALAB: SUBMIT FREE-TEXT ANSWER
    socket.on('TRIVIA_SUBMIT_ANSWER', ({ answer }) => {
      if (typeof answer !== 'string') return;
      const roomId = socket.data.roomId;
      if (!roomId) return;

      const room = roomManager.getTriviaRoom(roomId);
      if (!room) return;

      const result = room.submitAnswer(user.userId, answer);
      if (!result.accepted && result.reason === 'EMPTY_ANSWER') {
        socket.emit('SOCKET_ERROR', {
          code: 'EMPTY_ANSWER',
          message: 'Type an answer or choose Pass Round.',
        });
      }
    });

    // TRIVIALAB: PASS / SKIP ROUND
    socket.on('TRIVIA_SKIP_ANSWER', () => {
      const roomId = socket.data.roomId;
      if (!roomId) return;

      const room = roomManager.getTriviaRoom(roomId);
      if (!room) return;

      room.skipAnswer(user.userId);
    });

    // GUESS THE LYRICS: LIVE HOST SETTINGS UPDATE
    socket.on('LYRICS_UPDATE_SETTINGS', (patch) => {
      const roomId = socket.data.roomId;
      if (!roomId || !patch || typeof patch !== 'object') return;

      const room = roomManager.getLyricsRoom(roomId);
      if (!room) return;

      const updated = room.updateSettings(user.userId, patch);
      if (!updated) {
        socket.emit('SOCKET_ERROR', {
          code: 'SETTINGS_REJECTED',
          message: 'Only the host can update Guess The Lyrics settings while in the lobby.',
        });
      }
    });

    // GUESS THE LYRICS: SUBMIT MULTIPLE-CHOICE ANSWER (0-3)
    socket.on('LYRICS_SUBMIT_ANSWER', ({ choiceIndex }) => {
      if (typeof choiceIndex !== 'number') return;
      const roomId = socket.data.roomId;
      if (!roomId) return;

      const room = roomManager.getLyricsRoom(roomId);
      if (!room) return;

      const result = room.submitAnswer(user.userId, choiceIndex);
      if (!result.accepted && result.reason !== 'ALREADY_ANSWERED') {
        socket.emit('SOCKET_ERROR', {
          code: result.reason || 'ANSWER_REJECTED',
          message: 'Could not lock your lyric choice right now.',
        });
      }
    });

    // DO NOT REPEAT: LIVE HOST SETTINGS UPDATE
    socket.on('NOREPEAT_UPDATE_SETTINGS', (patch) => {
      const roomId = socket.data.roomId;
      if (!roomId || !patch || typeof patch !== 'object') return;

      const room = roomManager.getNoRepeatRoom(roomId);
      if (!room) return;

      const res = room.updateSettings(user.userId, patch);
      if (!res.ok) {
        socket.emit('SOCKET_ERROR', {
          code: 'SETTINGS_REJECTED',
          message: res.error || 'Only the host can update settings in the lobby.',
        });
      }
    });

    // DO NOT REPEAT: SUBMIT WORD GUESS (retryable inline until valid word locks in)
    socket.on('NOREPEAT_SUBMIT_ANSWER', ({ answer }) => {
      if (typeof answer !== 'string') return;
      const roomId = socket.data.roomId;
      if (!roomId) return;

      const room = roomManager.getNoRepeatRoom(roomId);
      if (!room) return;

      const feedback = room.submitAnswer(user.userId, answer);
      socket.emit('NOREPEAT_SUBMIT_FEEDBACK', feedback);
    });

    // PRIVATE ROOM REMATCH (Reset room to lobby without changing room code)
    socket.on('ROOM_RESET_REMATCH', () => {
      const roomId = socket.data.roomId;
      if (!roomId) return;

      const room = roomManager.getRoom(roomId);
      if (!room || room.mode !== 'PRIVATE') return;

      if (room.hostUserId !== user.userId) {
        socket.emit('SOCKET_ERROR', { code: 'FORBIDDEN', message: 'Only the room creator can initiate a rematch.' });
        return;
      }

      const reset = room.resetToLobby();
      if (reset) {
        emitRoomStateToRoom(room);
      }
    });

    // SYNC STATE
    socket.on('GAME_REQUEST_SYNC', () => {
      const roomId = socket.data.roomId;
      if (!roomId) return;

      const room = roomManager.getRoom(roomId);
      if (room) {
        emitRoomStateToSocket(socket, room);
      }
    });

    // CLOCK SYNC PING
    socket.on('CLOCK_SYNC_PING', ({ clientPing }) => {
      socket.emit('CLOCK_SYNC_PONG', {
        clientPing,
        serverTimestamp: Date.now(),
      });
    });

    // MANUAL RECONNECT REQUEST
    socket.on('ROOM_RECONNECT', ({ roomId }) => {
      if (!roomId || typeof roomId !== 'string') {
        socket.emit('SOCKET_ERROR', { code: 'RECONNECT_FAILED', message: 'Invalid room identifier.' });
        return;
      }
      const room = roomManager.getRoom(roomId);
      if (!room || room.status !== 'IN_PROGRESS') {
        socket.emit('SOCKET_ERROR', { code: 'RECONNECT_FAILED', message: 'No active match to restore.' });
        return;
      }

      const player = room.players.get(user.userId);
      const isValidPlayer =
        room.gameType === 'MATHRACE' ||
        room.gameType === 'CHESS' ||
        room.gameType === 'IMPOSTOR' ||
        room.gameType === 'TRIVIA' ||
        room.gameType === 'LYRICS' ||
        room.gameType === 'NOREPEAT'
          ? Boolean(player)
          : Boolean(player && (player as PlayerInGame).isAlive);

      if (!player || !isValidPlayer) {
        socket.emit('SOCKET_ERROR', { code: 'RECONNECT_FAILED', message: 'Player eliminated or not in match.' });
        return;
      }

      const pendingTimer = disconnectTimers.get(user.userId);
      if (pendingTimer) {
        clearTimeout(pendingTimer);
        disconnectTimers.delete(user.userId);
      }

      player.isDisconnected = false;
      player.disconnectedAt = undefined;

      socket.join(room.roomId);
      socket.data.roomId = room.roomId;

      emitRoomStateToSocket(socket, room);
      if (room.gameType === 'WORDCHAIN') {
        const wordTurn = room.getSummary().turnState;
        if (wordTurn) {
          socket.emit('GAME_TURN_START', wordTurn);
        }
      }
      emitRoomStateToRoom(room);
      console.log(`[Socket] Scholar manually reconnected: ${user.username} to room ${room.roomCode}`);
    });

    // LEAVE ROOM
    socket.on('ROOM_LEAVE', () => {
      const roomId = socket.data.roomId;
      if (!roomId) {
        emitClearRoomState(socket);
        return;
      }

      // Notify voice peers before leaving
      socket.to(roomId).emit('VOICE_PEER_LEFT', { userId: user.userId });

      // Leave socket channel immediately so no subsequent room state broadcasts reach this leaving socket
      socket.leave(roomId);
      delete socket.data.roomId;

      // Definitively clear the room state on this client
      emitClearRoomState(socket);

      const room = roomManager.getRoom(roomId);
      if (room) {
        const { newHostId, shouldClose } = room.removePlayer(user.userId);

        if (shouldClose) {
          roomManager.removeRoom(roomId);
        } else {
          io.to(roomId).emit('ROOM_PLAYER_LEFT', { userId: user.userId, newHostUserId: newHostId });
          emitRoomStateToRoom(room);
        }
      }
    });

    // WEBRTC OPEN MIC VOICE CHAT (Private Rooms)
    socket.on('VOICE_JOIN_ROOM', () => {
      let roomId = socket.data.roomId;
      if (!roomId) {
        for (const r of socket.rooms) {
          if (r !== socket.id) {
            roomId = r;
            socket.data.roomId = r;
            break;
          }
        }
      }
      if (!roomId) return;
      socket.to(roomId).emit('VOICE_PEER_JOINED', { userId: user.userId });
    });

    socket.on('VOICE_SIGNAL', ({ targetUserId, signal }) => {
      let roomId = socket.data.roomId;
      if (!roomId) {
        for (const r of socket.rooms) {
          if (r !== socket.id) {
            roomId = r;
            socket.data.roomId = r;
            break;
          }
        }
      }

      let delivered = false;

      // 1. Look in room sockets first
      if (roomId) {
        const roomSockets = io.sockets.adapter.rooms.get(roomId);
        if (roomSockets) {
          for (const socketId of roomSockets) {
            const peerSocket = io.sockets.sockets.get(socketId) as AuthenticatedSocket | undefined;
            const peerUserId = peerSocket?.data?.user?.userId || (peerSocket?.data?.user as any)?.id;
            if (peerSocket && peerUserId === targetUserId) {
              peerSocket.emit('VOICE_SIGNAL', {
                senderUserId: user.userId,
                signal,
              });
              delivered = true;
              break;
            }
          }
        }
      }

      // 2. Global fallback across connected sockets
      if (!delivered) {
        for (const [, peerSocket] of io.sockets.sockets) {
          const authSocket = peerSocket as AuthenticatedSocket;
          const peerUserId = authSocket?.data?.user?.userId || (authSocket?.data?.user as any)?.id;
          if (peerUserId === targetUserId) {
            authSocket.emit('VOICE_SIGNAL', {
              senderUserId: user.userId,
              signal,
            });
            break;
          }
        }
      }
    });

    socket.on('VOICE_STATE_UPDATE', ({ isMuted, isSpeaking }) => {
      let roomId = socket.data.roomId;
      if (!roomId) {
        for (const r of socket.rooms) {
          if (r !== socket.id) {
            roomId = r;
            socket.data.roomId = r;
            break;
          }
        }
      }
      if (!roomId) return;
      socket.to(roomId).emit('VOICE_STATE_UPDATE', {
        userId: user.userId,
        isMuted,
        isSpeaking,
      });
    });

    socket.on('VOICE_LEAVE_ROOM', () => {
      let roomId = socket.data.roomId;
      if (!roomId) {
        for (const r of socket.rooms) {
          if (r !== socket.id) {
            roomId = r;
            socket.data.roomId = r;
            break;
          }
        }
      }
      if (!roomId) return;
      socket.to(roomId).emit('VOICE_PEER_LEFT', { userId: user.userId });
    });

    // DISCONNECT
    socket.on('disconnect', () => {
      // Dequeue if waiting in matchmaking queue
      matchmakingService.dequeue(user.userId);

      const roomId = socket.data.roomId;
      if (!roomId) return;

      // Notify voice peers of departure
      socket.to(roomId).emit('VOICE_PEER_LEFT', { userId: user.userId });
      if (!roomId) return;

      const room = roomManager.getRoom(roomId);
      if (!room) return;

      if (room.status === 'WAITING') {
        const { newHostId, shouldClose } = room.removePlayer(user.userId);
        if (shouldClose) {
          roomManager.removeRoom(roomId);
        } else {
          io.to(roomId).emit('ROOM_PLAYER_LEFT', { userId: user.userId, newHostUserId: newHostId });
          emitRoomStateToRoom(room);
        }
      } else if (room.status === 'IN_PROGRESS') {
        if (
          room.gameType === 'MATHRACE' ||
          room.gameType === 'CHESS' ||
          room.gameType === 'IMPOSTOR' ||
          room.gameType === 'TRIVIA' ||
          room.gameType === 'LYRICS' ||
          room.gameType === 'NOREPEAT'
        ) {
          const player = room.players.get(user.userId);
          if (player) {
            if (room.gameType === 'TRIVIA' || room.gameType === 'LYRICS') {
              room.markPlayerDisconnected(user.userId);
            } else {
              player.isDisconnected = true;
              player.disconnectedAt = Date.now();
              emitRoomStateToRoom(room);
            }

            const timer = setTimeout(() => {
              disconnectTimers.delete(user.userId);
              const targetRoom =
                room.gameType === 'CHESS'
                  ? roomManager.getChessRoom(roomId)
                  : room.gameType === 'IMPOSTOR'
                  ? roomManager.getImpostorRoom(roomId)
                  : room.gameType === 'TRIVIA'
                  ? roomManager.getTriviaRoom(roomId)
                  : room.gameType === 'LYRICS'
                  ? roomManager.getLyricsRoom(roomId)
                  : room.gameType === 'NOREPEAT'
                  ? roomManager.getNoRepeatRoom(roomId)
                  : roomManager.getMathRoom(roomId);
              if (targetRoom && targetRoom.status === 'IN_PROGRESS') {
                let connectedHumansCount = 0;
                for (const p of targetRoom.players.values()) {
                  if (!p.userId.startsWith('guest-bot-') && !p.isDisconnected) {
                    connectedHumansCount++;
                  }
                }
                if (connectedHumansCount === 0) {
                  roomManager.removeRoom(roomId);
                }
              }
            }, 25000);

            disconnectTimers.set(user.userId, timer);
          }
          return;
        }

        const player = room.players.get(user.userId);
        if (player && player.isAlive) {
          player.isDisconnected = true;
          player.disconnectedAt = Date.now();
          io.to(roomId).emit('ROOM_STATE_UPDATE', room.getSummary());

          // 25-second grace window before auto-forfeit elimination
          const timer = setTimeout(() => {
            disconnectTimers.delete(user.userId);
            const targetRoom = roomManager.getWordRoom(roomId);
            if (targetRoom && targetRoom.status === 'IN_PROGRESS') {
              const p = targetRoom.players.get(user.userId);
              if (p && p.isDisconnected && p.isAlive) {
                targetRoom.eliminatePlayer(user.userId, 'DISCONNECT');
              }
            }
          }, 25000);

          disconnectTimers.set(user.userId, timer);
        }
      }
    });
  });
}

function getRejectionMessage(reason: string, word: string, language: GameLanguage = 'ENGLISH'): string {
  switch (reason) {
    case 'NOT_IN_DICTIONARY': {
      if (language === 'BISAYA') {
        return `'${word}' is not in the approved Bisaya dictionary.`;
      }
      if (language === 'TAGALOG') {
        return `'${word}' is not in the approved Tagalog dictionary.`;
      }
      if (language === 'MIXED') {
        return `'${word}' is not in the approved dictionary (English / Tagalog / Bisaya).`;
      }
      return `'${word}' is not in the approved English dictionary.`;
    }
    case 'ALREADY_USED':
      return `'${word}' has already been chained in this match!`;
    case 'INVALID_PREFIX':
      return `Word must begin with the final letter of the previous word.`;
    case 'TOO_SHORT':
      return `Word must be at least 3 letters long.`;
    case 'TOO_LONG':
      return `Word cannot exceed 46 letters.`;
    case 'NOT_YOUR_TURN':
      return `Wait for your turn!`;
    case 'RATE_LIMITED':
      return `Too many rapid attempts. Please slow down!`;
    default:
      return `Word rejected (${reason})`;
  }
}
