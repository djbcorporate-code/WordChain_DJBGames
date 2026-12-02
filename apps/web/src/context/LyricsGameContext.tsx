import {
  GameMode,
  GameType,
  LyricsCategoryId,
  LyricsPlayerInGame,
  LyricsRoomSettings,
  LyricsRoomSummary,
  LyricsRoundResultPayload,
  RankProgressionDelta,
  RoomChatMessage,
} from '@wordchain/shared';
import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { socketService } from '../services/socket.js';
import { soundManager } from '../utils/sound.js';
import { useAuth } from './AuthContext.js';

const ACTIVE_LYRICS_ROOM_KEY = 'djb_lyrics_active_room';

export interface LyricsQueueStatus {
  inQueue: boolean;
  mode?: GameMode;
  lyricsCategory?: LyricsCategoryId;
  position?: number;
  estimatedWaitSec?: number;
}

export interface LyricsMatchFoundInfo {
  roomId: string;
  mode: GameMode;
  lyricsCategory?: LyricsCategoryId;
  countdownSec: number;
}

interface LyricsGameContextType {
  lyricsRoom: LyricsRoomSummary | null;
  queueStatus: LyricsQueueStatus | null;
  matchFound: LyricsMatchFoundInfo | null;
  roundResult: LyricsRoundResultPayload | null;
  roundHistory: LyricsRoundResultPayload[];
  countdownSec: number | null;
  matchWinner: {
    winnerId: string;
    isDraw?: boolean;
    standings: LyricsPlayerInGame[];
    deltas?: Record<string, RankProgressionDelta>;
  } | null;
  chatMessages: RoomChatMessage[];
  isConnected: boolean;
  error: string | null;
  kickedNotice: string | null;
  joinQueue: (mode?: GameMode, category?: LyricsCategoryId) => void;
  leaveQueue: () => void;
  createPrivateRoom: (settings?: Partial<LyricsRoomSettings>) => void;
  updateSettings: (patch: Partial<LyricsRoomSettings>) => void;
  joinRoom: (code: string) => void;
  leaveRoom: () => void;
  toggleReady: (isReady: boolean) => void;
  addGuestPlayer: () => void;
  startMatch: () => void;
  kickPlayer: (targetUserId: string) => void;
  sendChatMessage: (text: string) => void;
  submitAnswer: (choiceIndex: number) => void;
  resetRematch: () => void;
  clearError: () => void;
  dismissKickedNotice: () => void;
  clearMatchWinner: () => void;
}

const LyricsGameContext = createContext<LyricsGameContextType | undefined>(undefined);

export const LyricsGameProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, loading: authLoading, refreshUser } = useAuth();
  const [lyricsRoom, setLyricsRoom] = useState<LyricsRoomSummary | null>(null);
  const lyricsRoomRef = useRef<LyricsRoomSummary | null>(null);

  const [queueStatus, setQueueStatus] = useState<LyricsQueueStatus | null>(null);
  const [matchFound, setMatchFound] = useState<LyricsMatchFoundInfo | null>(null);
  const [roundResult, setRoundResult] = useState<LyricsRoundResultPayload | null>(null);
  const [roundHistory, setRoundHistory] = useState<LyricsRoundResultPayload[]>([]);
  const [countdownSec, setCountdownSec] = useState<number | null>(null);
  const [matchWinner, setMatchWinner] = useState<{
    winnerId: string;
    isDraw?: boolean;
    standings: LyricsPlayerInGame[];
    deltas?: Record<string, RankProgressionDelta>;
  } | null>(null);
  const [chatMessages, setChatMessages] = useState<RoomChatMessage[]>([]);
  const [isConnected, setIsConnected] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [kickedNotice, setKickedNotice] = useState<string | null>(null);
  const errorTimeoutRef = useRef<number | null>(null);

  const setLyricsRoomSafe = useCallback((room: LyricsRoomSummary | null) => {
    lyricsRoomRef.current = room;
    setLyricsRoom(room);
  }, []);

  useEffect(() => {
    if (authLoading) return;

    if (!user) {
      setLyricsRoomSafe(null);
      setQueueStatus(null);
      setMatchFound(null);
      setRoundResult(null);
      setRoundHistory([]);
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
        const savedRoomId = localStorage.getItem(ACTIVE_LYRICS_ROOM_KEY);
        if (savedRoomId) {
          socketService.reconnect(savedRoomId);
        }
      } catch {
        // ignore
      }
    };

    const handleDisconnect = () => setIsConnected(false);

    const handleQueueStatus = (status: {
      inQueue: boolean;
      gameType?: GameType;
      mode?: GameMode;
      lyricsCategory?: LyricsCategoryId;
      position?: number;
      estimatedWaitSec?: number;
    }) => {
      if (!status.inQueue) {
        setQueueStatus(null);
        return;
      }
      if (status.gameType !== 'LYRICS') return;
      setQueueStatus({
        inQueue: true,
        mode: status.mode,
        lyricsCategory: status.lyricsCategory,
        position: status.position,
        estimatedWaitSec: status.estimatedWaitSec,
      });
    };

    const handleMatchFound = (info: {
      roomId: string;
      gameType?: GameType;
      mode: GameMode;
      lyricsCategory?: LyricsCategoryId;
      countdownSec: number;
    }) => {
      if (info.gameType !== 'LYRICS') return;
      soundManager.playVictory();
      setQueueStatus(null);
      setRoundHistory([]);
      setMatchFound({
        roomId: info.roomId,
        mode: info.mode,
        lyricsCategory: info.lyricsCategory,
        countdownSec: info.countdownSec,
      });
    };

    const handleRoomStateUpdate = (summary: LyricsRoomSummary | null) => {
      setLyricsRoomSafe(summary);
      if (!summary) {
        setRoundResult(null);
        setRoundHistory([]);
        setMatchWinner(null);
        setMatchFound(null);
        setCountdownSec(null);
        setChatMessages([]);
        try {
          localStorage.removeItem(ACTIVE_LYRICS_ROOM_KEY);
        } catch {
          // ignore
        }
        return;
      }

      if (summary.status === 'IN_PROGRESS' || summary.status === 'COUNTDOWN') {
        setMatchFound(null);
        try {
          localStorage.setItem(ACTIVE_LYRICS_ROOM_KEY, summary.roomId);
        } catch {
          // ignore
        }
      } else if (summary.status === 'WAITING' || summary.status === 'FINISHED') {
        setCountdownSec(null);
        if (summary.status === 'WAITING') {
          setMatchWinner(null);
          setRoundResult(null);
          setRoundHistory([]);
        }
        try {
          localStorage.removeItem(ACTIVE_LYRICS_ROOM_KEY);
        } catch {
          // ignore
        }
      }

      if (summary.chatHistory) {
        setChatMessages(summary.chatHistory);
      }

      if (summary.lastRoundResult) {
        setRoundResult(summary.lastRoundResult);
      } else if (summary.roundState?.phase === 'QUESTION') {
        setRoundResult(null);
      }
    };

    const handleCountdownTick = ({ remainingSec }: { remainingSec: number }) => {
      if (lyricsRoomRef.current) {
        setCountdownSec(remainingSec);
      }
    };

    const handleRoundEnded = (payload: LyricsRoundResultPayload) => {
      setRoundResult(payload);
      setRoundHistory((prev) =>
        prev.some((r) => r.roundNumber === payload.roundNumber) ? prev : [...prev, payload]
      );
      const myOutcome = payload.outcomes.find((o) => o.userId === user.id);
      if (myOutcome) {
        if (myOutcome.isCorrect) {
          soundManager.playTriviaCorrect();
        } else {
          soundManager.playTriviaWrong();
        }
      }
    };

    const handleMatchEnded = (payload: {
      winnerId: string;
      isDraw?: boolean;
      standings: LyricsPlayerInGame[];
      deltas: Record<string, RankProgressionDelta>;
    }) => {
      setMatchWinner(payload);
      soundManager.playVictory();
      refreshUser().catch(() => {});
    };

    const handleChatMessage = (msg: RoomChatMessage) => {
      if (!lyricsRoomRef.current || msg.roomId !== lyricsRoomRef.current.roomId) return;
      setChatMessages((prev) => (prev.some((m) => m.id === msg.id) ? prev : [...prev, msg]));
    };

    const handleRoomKicked = ({ reason }: { reason?: string }) => {
      if (!lyricsRoomRef.current) return;
      setKickedNotice(reason || 'You were removed from the Guess The Lyrics lobby.');
      setLyricsRoomSafe(null);
      setMatchWinner(null);
      setRoundResult(null);
      setRoundHistory([]);
    };

    const handleSocketError = (err: { code: string; message: string }) => {
      if (!lyricsRoomRef.current && !queueStatus?.inQueue) return;
      setError(err.message);
      if (errorTimeoutRef.current) window.clearTimeout(errorTimeoutRef.current);
      errorTimeoutRef.current = window.setTimeout(() => setError(null), 4500);
    };

    socket.on('connect', handleConnect);
    socket.on('disconnect', handleDisconnect);
    socket.on('QUEUE_STATUS', handleQueueStatus);
    socket.on('MATCH_FOUND', handleMatchFound);
    socket.on('LYRICS_ROOM_STATE_UPDATE', handleRoomStateUpdate);
    socket.on('ROOM_COUNTDOWN_TICK', handleCountdownTick);
    socket.on('LYRICS_ROUND_ENDED', handleRoundEnded);
    socket.on('LYRICS_MATCH_ENDED', handleMatchEnded);
    socket.on('ROOM_CHAT_MESSAGE', handleChatMessage);
    socket.on('ROOM_KICKED', handleRoomKicked);
    socket.on('SOCKET_ERROR', handleSocketError);

    return () => {
      socket.off('connect', handleConnect);
      socket.off('disconnect', handleDisconnect);
      socket.off('QUEUE_STATUS', handleQueueStatus);
      socket.off('MATCH_FOUND', handleMatchFound);
      socket.off('LYRICS_ROOM_STATE_UPDATE', handleRoomStateUpdate);
      socket.off('ROOM_COUNTDOWN_TICK', handleCountdownTick);
      socket.off('LYRICS_ROUND_ENDED', handleRoundEnded);
      socket.off('LYRICS_MATCH_ENDED', handleMatchEnded);
      socket.off('ROOM_CHAT_MESSAGE', handleChatMessage);
      socket.off('ROOM_KICKED', handleRoomKicked);
      socket.off('SOCKET_ERROR', handleSocketError);
      if (errorTimeoutRef.current) window.clearTimeout(errorTimeoutRef.current);
    };
  }, [authLoading, user, refreshUser, setLyricsRoomSafe]);

  const joinQueue = useCallback((mode: GameMode = 'CASUAL', category: LyricsCategoryId = 'ALL_RANDOM') => {
    setError(null);
    socketService.joinLyricsQueue(mode, category);
  }, []);

  const leaveQueue = useCallback(() => {
    socketService.leaveQueue();
    setQueueStatus(null);
  }, []);

  const createPrivateRoom = useCallback((settings?: Partial<LyricsRoomSettings>) => {
    setError(null);
    socketService.createLyricsPrivateRoom(settings);
  }, []);

  const updateSettings = useCallback((patch: Partial<LyricsRoomSettings>) => {
    socketService.updateLyricsSettings(patch);
  }, []);

  const joinRoom = useCallback((code: string) => {
    setError(null);
    socketService.joinRoom(code);
  }, []);

  const leaveRoom = useCallback(() => {
    socketService.leaveRoom();
    setLyricsRoomSafe(null);
    setRoundResult(null);
    setRoundHistory([]);
    setMatchWinner(null);
    setMatchFound(null);
    setCountdownSec(null);
    setChatMessages([]);
    try {
      localStorage.removeItem(ACTIVE_LYRICS_ROOM_KEY);
    } catch {
      // ignore
    }
  }, [setLyricsRoomSafe]);

  const toggleReady = useCallback((isReady: boolean) => {
    socketService.toggleReady(isReady);
  }, []);

  const addGuestPlayer = useCallback(() => {
    socketService.addGuestPlayer();
  }, []);

  const startMatch = useCallback(() => {
    setRoundHistory([]);
    socketService.startMatch();
  }, []);

  const kickPlayer = useCallback((targetUserId: string) => {
    socketService.kickPlayer(targetUserId);
  }, []);

  const sendChatMessage = useCallback((text: string) => {
    socketService.sendChatMessage(text);
  }, []);

  const submitAnswer = useCallback((choiceIndex: number) => {
    soundManager.playChipLock();
    socketService.submitLyricsAnswer(choiceIndex);
  }, []);

  const resetRematch = useCallback(() => {
    setMatchWinner(null);
    setRoundResult(null);
    setRoundHistory([]);
    socketService.resetRematch();
  }, []);

  const clearError = useCallback(() => setError(null), []);
  const dismissKickedNotice = useCallback(() => setKickedNotice(null), []);
  const clearMatchWinner = useCallback(() => setMatchWinner(null), []);

  return (
    <LyricsGameContext.Provider
      value={{
        lyricsRoom,
        queueStatus,
        matchFound,
        roundResult,
        roundHistory,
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
        submitAnswer,
        resetRematch,
        clearError,
        dismissKickedNotice,
        clearMatchWinner,
      }}
    >
      {children}
    </LyricsGameContext.Provider>
  );
};

export const useLyricsGame = (): LyricsGameContextType => {
  const ctx = useContext(LyricsGameContext);
  if (!ctx) {
    throw new Error('useLyricsGame must be used within LyricsGameProvider');
  }
  return ctx;
};
