import {
  GameMode,
  GameType,
  RankProgressionDelta,
  RoomChatMessage,
  TriviaCategoryId,
  TriviaPlayerInGame,
  TriviaRoomSummary,
  TriviaRoundResultPayload,
  TriviaSettings,
} from '@wordchain/shared';
import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { socketService } from '../services/socket.js';
import { soundManager } from '../utils/sound.js';
import { useAuth } from './AuthContext.js';

const ACTIVE_TRIVIA_ROOM_KEY = 'trivialab_active_room';

export interface TriviaQueueStatus {
  inQueue: boolean;
  mode?: GameMode;
  triviaCategory?: TriviaCategoryId;
  position?: number;
  estimatedWaitSec?: number;
}

export interface TriviaMatchFoundInfo {
  roomId: string;
  mode: GameMode;
  triviaCategory?: TriviaCategoryId;
  countdownSec: number;
}

interface TriviaGameContextType {
  triviaRoom: TriviaRoomSummary | null;
  queueStatus: TriviaQueueStatus | null;
  matchFound: TriviaMatchFoundInfo | null;
  roundResult: TriviaRoundResultPayload | null;
  countdownSec: number | null;
  matchWinner: {
    winnerId: string;
    isDraw?: boolean;
    standings: TriviaPlayerInGame[];
    deltas?: Record<string, RankProgressionDelta>;
  } | null;
  chatMessages: RoomChatMessage[];
  isConnected: boolean;
  error: string | null;
  kickedNotice: string | null;
  joinQueue: (mode?: GameMode, category?: TriviaCategoryId) => void;
  leaveQueue: () => void;
  createPrivateRoom: (settings?: Partial<TriviaSettings>) => void;
  updateSettings: (patch: Partial<TriviaSettings>) => void;
  joinRoom: (code: string) => void;
  leaveRoom: () => void;
  toggleReady: (isReady: boolean) => void;
  addGuestPlayer: () => void;
  startMatch: () => void;
  kickPlayer: (targetUserId: string) => void;
  sendChatMessage: (text: string) => void;
  submitWager: (wager: number) => void;
  submitAnswer: (answer: string) => void;
  skipAnswer: () => void;
  resetRematch: () => void;
  clearError: () => void;
  dismissKickedNotice: () => void;
  clearMatchWinner: () => void;
}

const TriviaGameContext = createContext<TriviaGameContextType | undefined>(undefined);

export const TriviaGameProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, loading: authLoading, refreshUser } = useAuth();
  const [triviaRoom, setTriviaRoom] = useState<TriviaRoomSummary | null>(null);
  const triviaRoomRef = useRef<TriviaRoomSummary | null>(null);
  const prevPhaseRef = useRef<string | undefined>(undefined);

  const [queueStatus, setQueueStatus] = useState<TriviaQueueStatus | null>(null);
  const [matchFound, setMatchFound] = useState<TriviaMatchFoundInfo | null>(null);
  const [roundResult, setRoundResult] = useState<TriviaRoundResultPayload | null>(null);
  const [countdownSec, setCountdownSec] = useState<number | null>(null);
  const [matchWinner, setMatchWinner] = useState<{
    winnerId: string;
    isDraw?: boolean;
    standings: TriviaPlayerInGame[];
    deltas?: Record<string, RankProgressionDelta>;
  } | null>(null);
  const [chatMessages, setChatMessages] = useState<RoomChatMessage[]>([]);
  const [isConnected, setIsConnected] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [kickedNotice, setKickedNotice] = useState<string | null>(null);

  const errorTimeoutRef = useRef<number | null>(null);

  const setTriviaRoomSafe = useCallback((room: TriviaRoomSummary | null) => {
    triviaRoomRef.current = room;
    setTriviaRoom(room);
  }, []);

  useEffect(() => {
    if (authLoading) return;

    if (!user) {
      setTriviaRoomSafe(null);
      setQueueStatus(null);
      setMatchFound(null);
      setRoundResult(null);
      setCountdownSec(null);
      setMatchWinner(null);
      setChatMessages([]);
      setIsConnected(false);
      return;
    }

    const socket = socketService.connect();
    setIsConnected(socket.connected);

    const handleConnect = () => {
      setIsConnected(true);
      try {
        const savedRoomId = localStorage.getItem(ACTIVE_TRIVIA_ROOM_KEY);
        if (savedRoomId) {
          socketService.reconnect(savedRoomId);
        }
      } catch {
        // ignore storage errors
      }
    };

    const handleDisconnect = () => {
      setIsConnected(false);
    };

    const handleQueueStatus = (status: {
      inQueue: boolean;
      gameType?: GameType;
      mode?: GameMode;
      triviaCategory?: TriviaCategoryId;
      position?: number;
      estimatedWaitSec?: number;
    }) => {
      if (!status.inQueue) {
        setQueueStatus(null);
        return;
      }
      if (status.gameType !== 'TRIVIA') return;
      setQueueStatus({
        inQueue: true,
        mode: status.mode,
        triviaCategory: status.triviaCategory,
        position: status.position,
        estimatedWaitSec: status.estimatedWaitSec,
      });
    };

    const handleMatchFound = (info: {
      roomId: string;
      gameType?: GameType;
      mode: GameMode;
      triviaCategory?: TriviaCategoryId;
      countdownSec: number;
    }) => {
      if (info.gameType !== 'TRIVIA') return;
      soundManager.playVictory();
      setQueueStatus(null);
      setMatchFound({
        roomId: info.roomId,
        mode: info.mode,
        triviaCategory: info.triviaCategory,
        countdownSec: info.countdownSec,
      });
    };

    const handleRoomStateUpdate = (summary: TriviaRoomSummary | null) => {
      setTriviaRoomSafe(summary);
      if (!summary) {
        setRoundResult(null);
        setMatchWinner(null);
        setMatchFound(null);
        setCountdownSec(null);
        setChatMessages([]);
        prevPhaseRef.current = undefined;
        try {
          localStorage.removeItem(ACTIVE_TRIVIA_ROOM_KEY);
        } catch {
          // ignore
        }
        return;
      }

      if (summary.status === 'IN_PROGRESS' || summary.status === 'COUNTDOWN') {
        setMatchFound(null);
        try {
          localStorage.setItem(ACTIVE_TRIVIA_ROOM_KEY, summary.roomId);
        } catch {
          // ignore
        }
      } else if (summary.status === 'WAITING' || summary.status === 'FINISHED') {
        setCountdownSec(null);
        if (summary.status === 'WAITING') {
          setMatchWinner(null);
          setRoundResult(null);
        }
        try {
          localStorage.removeItem(ACTIVE_TRIVIA_ROOM_KEY);
        } catch {
          // ignore
        }
      }

      if (summary.chatHistory) {
        setChatMessages(summary.chatHistory);
      }

      if (summary.lastRoundResult) {
        setRoundResult(summary.lastRoundResult);
      } else if (summary.roundState?.phase === 'WAGERING') {
        setRoundResult(null);
      }

      const nextPhase = summary.roundState?.phase;
      if (nextPhase && nextPhase !== prevPhaseRef.current) {
        if (nextPhase === 'ANSWERING') {
          soundManager.playBriefingReveal();
        }
        prevPhaseRef.current = nextPhase;
      }
    };

    const handleCountdownTick = ({ remainingSec }: { remainingSec: number }) => {
      if (triviaRoomRef.current) {
        setCountdownSec(remainingSec);
      }
    };

    const handleRoundEnded = (payload: TriviaRoundResultPayload) => {
      setRoundResult(payload);
      const mySub = payload.submissions.find((s) => s.userId === user.id);
      if (mySub) {
        if (mySub.isCorrect) {
          soundManager.playTriviaCorrect();
        } else {
          soundManager.playTriviaWrong();
        }
      }
    };

    const handleMatchEnded = (payload: {
      winnerId: string;
      isDraw?: boolean;
      standings: TriviaPlayerInGame[];
      deltas: Record<string, RankProgressionDelta>;
    }) => {
      setMatchWinner(payload);
      soundManager.playVictory();
      refreshUser().catch(() => {});
    };

    const handleChatMessage = (msg: RoomChatMessage) => {
      if (!triviaRoomRef.current || msg.roomId !== triviaRoomRef.current.roomId) return;
      setChatMessages((prev) => (prev.some((m) => m.id === msg.id) ? prev : [...prev, msg]));
    };

    const handleRoomKicked = ({ reason }: { reason?: string }) => {
      if (!triviaRoomRef.current) return;
      setKickedNotice(reason || 'You were removed from the TriviaLab lobby.');
      setTriviaRoomSafe(null);
      setMatchWinner(null);
      setRoundResult(null);
    };

    const handleSocketError = (err: { code: string; message: string }) => {
      if (!triviaRoomRef.current && !queueStatus?.inQueue) return;
      setError(err.message);
      if (errorTimeoutRef.current) window.clearTimeout(errorTimeoutRef.current);
      errorTimeoutRef.current = window.setTimeout(() => setError(null), 4500);
    };

    socket.on('connect', handleConnect);
    socket.on('disconnect', handleDisconnect);
    socket.on('QUEUE_STATUS', handleQueueStatus);
    socket.on('MATCH_FOUND', handleMatchFound);
    socket.on('TRIVIA_ROOM_STATE_UPDATE', handleRoomStateUpdate);
    socket.on('ROOM_COUNTDOWN_TICK', handleCountdownTick);
    socket.on('TRIVIA_ROUND_ENDED', handleRoundEnded);
    socket.on('TRIVIA_MATCH_ENDED', handleMatchEnded);
    socket.on('ROOM_CHAT_MESSAGE', handleChatMessage);
    socket.on('ROOM_KICKED', handleRoomKicked);
    socket.on('SOCKET_ERROR', handleSocketError);

    return () => {
      socket.off('connect', handleConnect);
      socket.off('disconnect', handleDisconnect);
      socket.off('QUEUE_STATUS', handleQueueStatus);
      socket.off('MATCH_FOUND', handleMatchFound);
      socket.off('TRIVIA_ROOM_STATE_UPDATE', handleRoomStateUpdate);
      socket.off('ROOM_COUNTDOWN_TICK', handleCountdownTick);
      socket.off('TRIVIA_ROUND_ENDED', handleRoundEnded);
      socket.off('TRIVIA_MATCH_ENDED', handleMatchEnded);
      socket.off('ROOM_CHAT_MESSAGE', handleChatMessage);
      socket.off('ROOM_KICKED', handleRoomKicked);
      socket.off('SOCKET_ERROR', handleSocketError);
      if (errorTimeoutRef.current) window.clearTimeout(errorTimeoutRef.current);
    };
  }, [authLoading, user, refreshUser, setTriviaRoomSafe]);

  const joinQueue = useCallback((mode: GameMode = 'CASUAL', category: TriviaCategoryId = 'MIXED') => {
    setError(null);
    socketService.joinTriviaQueue(mode, category);
  }, []);

  const leaveQueue = useCallback(() => {
    socketService.leaveQueue();
    setQueueStatus(null);
  }, []);

  const createPrivateRoom = useCallback((settings?: Partial<TriviaSettings>) => {
    setError(null);
    socketService.createTriviaPrivateRoom(settings);
  }, []);

  const updateSettings = useCallback((patch: Partial<TriviaSettings>) => {
    socketService.updateTriviaSettings(patch);
  }, []);

  const joinRoom = useCallback((code: string) => {
    setError(null);
    socketService.joinRoom(code);
  }, []);

  const leaveRoom = useCallback(() => {
    socketService.leaveRoom();
    setTriviaRoomSafe(null);
    setRoundResult(null);
    setMatchWinner(null);
    setMatchFound(null);
    setCountdownSec(null);
    setChatMessages([]);
    try {
      localStorage.removeItem(ACTIVE_TRIVIA_ROOM_KEY);
    } catch {
      // ignore
    }
  }, [setTriviaRoomSafe]);

  const toggleReady = useCallback((isReady: boolean) => {
    socketService.toggleReady(isReady);
  }, []);

  const addGuestPlayer = useCallback(() => {
    socketService.addGuestPlayer();
  }, []);

  const startMatch = useCallback(() => {
    socketService.startMatch();
  }, []);

  const kickPlayer = useCallback((targetUserId: string) => {
    socketService.kickPlayer(targetUserId);
  }, []);

  const sendChatMessage = useCallback((text: string) => {
    socketService.sendChatMessage(text);
  }, []);

  const submitWager = useCallback((wager: number) => {
    soundManager.playChipLock();
    socketService.submitTriviaWager(wager);
  }, []);

  const submitAnswer = useCallback((answer: string) => {
    soundManager.playChipLock();
    socketService.submitTriviaAnswer(answer);
  }, []);

  const skipAnswer = useCallback(() => {
    socketService.skipTriviaAnswer();
  }, []);

  const resetRematch = useCallback(() => {
    setMatchWinner(null);
    setRoundResult(null);
    socketService.resetRematch();
  }, []);

  const clearError = useCallback(() => setError(null), []);
  const dismissKickedNotice = useCallback(() => setKickedNotice(null), []);
  const clearMatchWinner = useCallback(() => setMatchWinner(null), []);

  return (
    <TriviaGameContext.Provider
      value={{
        triviaRoom,
        queueStatus,
        matchFound,
        roundResult,
        countdownSec,
        matchWinner,
        chatMessages,
        isConnected,
        error,
        kickedNotice,
        joinQueue,
        leaveQueue,
        createPrivateRoom,
        updateSettings,
        joinRoom,
        leaveRoom,
        toggleReady,
        addGuestPlayer,
        startMatch,
        kickPlayer,
        sendChatMessage,
        submitWager,
        submitAnswer,
        skipAnswer,
        resetRematch,
        clearError,
        dismissKickedNotice,
        clearMatchWinner,
      }}
    >
      {children}
    </TriviaGameContext.Provider>
  );
};

export const useTriviaGame = (): TriviaGameContextType => {
  const ctx = useContext(TriviaGameContext);
  if (!ctx) {
    throw new Error('useTriviaGame must be used within TriviaGameProvider');
  }
  return ctx;
};
