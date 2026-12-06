import {
  GameMode,
  NoRepeatCategoryId,
  NoRepeatMatchEndedPayload,
  NoRepeatRoomSettings,
  NoRepeatRoomSummary,
  NoRepeatRoundResultPayload,
  NoRepeatSubmitFeedbackPayload,
  RoomChatMessage,
} from '@wordchain/shared';
import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { socketService } from '../services/socket.js';
import { soundManager } from '../utils/sound.js';
import { useAuth } from './AuthContext.js';

export interface NoRepeatQueueState {
  inQueue: boolean;
  mode?: GameMode;
  category?: NoRepeatCategoryId;
  position?: number;
  estimatedWaitSec?: number;
}

interface NoRepeatGameContextType {
  noRepeatRoom: NoRepeatRoomSummary | null;
  queueStatus: NoRepeatQueueState | null;
  countdownRemaining: number | null;
  submitFeedback: NoRepeatSubmitFeedbackPayload | null;
  lastRoundResult: NoRepeatRoundResultPayload | null;
  matchEnded: NoRepeatMatchEndedPayload | null;
  error: string | null;
  kickedNotice: string | null;
  joinQueue: (mode: GameMode, category?: NoRepeatCategoryId) => void;
  leaveQueue: () => void;
  createPrivateRoom: (settings?: Partial<NoRepeatRoomSettings>) => void;
  joinRoomByCode: (roomCode: string) => void;
  leaveRoom: () => void;
  toggleReady: (isReady: boolean) => void;
  addGuestPlayer: () => void;
  startMatch: () => void;
  kickPlayer: (targetUserId: string) => void;
  sendChatMessage: (text: string) => void;
  updateSettings: (patch: Partial<NoRepeatRoomSettings>) => void;
  submitAnswer: (answer: string) => void;
  resetRematch: () => void;
  dismissMatchEnded: () => void;
  clearError: () => void;
  clearFeedback: () => void;
  dismissKickedNotice: () => void;
}

const NoRepeatGameContext = createContext<NoRepeatGameContextType | null>(null);

export const NoRepeatGameProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, loading: authLoading, refreshUser } = useAuth();
  const [noRepeatRoom, setNoRepeatRoom] = useState<NoRepeatRoomSummary | null>(null);
  const [queueStatus, setQueueStatus] = useState<NoRepeatQueueState | null>(null);
  const [countdownRemaining, setCountdownRemaining] = useState<number | null>(null);
  const [submitFeedback, setSubmitFeedback] = useState<NoRepeatSubmitFeedbackPayload | null>(null);
  const [lastRoundResult, setLastRoundResult] = useState<NoRepeatRoundResultPayload | null>(null);
  const [matchEnded, setMatchEnded] = useState<NoRepeatMatchEndedPayload | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [kickedNotice, setKickedNotice] = useState<string | null>(null);

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      setNoRepeatRoom(null);
      setQueueStatus(null);
      setCountdownRemaining(null);
      setSubmitFeedback(null);
      setLastRoundResult(null);
      setMatchEnded(null);
      return;
    }

    const socket = socketService.connect();

    const handleQueueStatus = (payload: any) => {
      if (payload.inQueue && payload.gameType === 'NOREPEAT') {
        setQueueStatus({
          inQueue: true,
          mode: payload.mode,
          category: payload.noRepeatCategory,
          position: payload.position,
          estimatedWaitSec: payload.estimatedWaitSec,
        });
      } else if (!payload.inQueue || payload.gameType !== 'NOREPEAT') {
        setQueueStatus(null);
      }
    };

    const handleMatchFound = (payload: any) => {
      if (payload.gameType === 'NOREPEAT') {
        setQueueStatus(null);
        setCountdownRemaining(payload.countdownSec ?? 3);
        soundManager.playYourTurn();
      }
    };

    const handleRoomUpdate = (summary: NoRepeatRoomSummary | null) => {
      setNoRepeatRoom(summary);
      if (!summary) {
        setCountdownRemaining(null);
        setSubmitFeedback(null);
        setLastRoundResult(null);
        setMatchEnded(null);
        return;
      }

      if (summary.status === 'WAITING' || summary.status === 'COUNTDOWN') {
        setMatchEnded(null);
        setSubmitFeedback(null);
        setLastRoundResult(null);
      }
      if (summary.status === 'IN_PROGRESS') {
        setCountdownRemaining(null);
        if (summary.roundState?.phase === 'PROMPT') {
          const me = summary.players.find((p) => p.userId === user.id);
          if (!me?.hasLockedAnswer) {
            setSubmitFeedback((prev) => (prev?.accepted ? null : prev));
          }
        }
      }
      if (summary.lastRoundResult) {
        setLastRoundResult(summary.lastRoundResult);
      }
    };

    const handleCountdownTick = ({ remainingSec }: { remainingSec: number }) => {
      setCountdownRemaining(remainingSec);
      soundManager.playTimerTick();
    };

    const handleSubmitFeedback = (payload: NoRepeatSubmitFeedbackPayload) => {
      setSubmitFeedback(payload);
      if (payload.accepted) {
        soundManager.playWordAccepted();
      } else {
        soundManager.playWordRejected();
      }
    };

    const handleRoundEnded = (payload: NoRepeatRoundResultPayload) => {
      setLastRoundResult(payload);
      setSubmitFeedback(null);
      const myOutcome = payload.outcomes.find((o) => o.userId === user.id);
      if (myOutcome) {
        if (myOutcome.lostLife) {
          soundManager.playWordRejected();
        } else if (myOutcome.status === 'SAFE') {
          soundManager.playWordAccepted();
        }
      }
    };

    const handleMatchEnded = (payload: NoRepeatMatchEndedPayload) => {
      setMatchEnded(payload);
      if (payload.winnerId === user.id) {
        soundManager.playVictory();
      } else {
        soundManager.playEliminated();
      }
      refreshUser().catch(() => {});
    };

    const handleChatMessage = (msg: RoomChatMessage) => {
      setNoRepeatRoom((prev) => {
        if (!prev || prev.roomId !== msg.roomId) return prev;
        if (prev.chatHistory.some((m) => m.id === msg.id)) return prev;
        return {
          ...prev,
          chatHistory: [...prev.chatHistory, msg].slice(-100),
        };
      });
    };

    const handleRoomKicked = (payload: { reason?: string }) => {
      setNoRepeatRoom((prev) => {
        if (prev) {
          setKickedNotice(payload.reason || 'You were removed from the room by the host.');
        }
        return null;
      });
      setMatchEnded(null);
    };

    const handleSocketError = (err: { code: string; message: string }) => {
      setError(err.message);
    };

    socket.on('QUEUE_STATUS', handleQueueStatus);
    socket.on('MATCH_FOUND', handleMatchFound);
    socket.on('NOREPEAT_ROOM_STATE_UPDATE', handleRoomUpdate);
    socket.on('ROOM_COUNTDOWN_TICK', handleCountdownTick);
    socket.on('NOREPEAT_SUBMIT_FEEDBACK', handleSubmitFeedback);
    socket.on('NOREPEAT_ROUND_ENDED', handleRoundEnded);
    socket.on('NOREPEAT_MATCH_ENDED', handleMatchEnded);
    socket.on('ROOM_CHAT_MESSAGE', handleChatMessage);
    socket.on('ROOM_KICKED', handleRoomKicked);
    socket.on('SOCKET_ERROR', handleSocketError);

    return () => {
      socket.off('QUEUE_STATUS', handleQueueStatus);
      socket.off('MATCH_FOUND', handleMatchFound);
      socket.off('NOREPEAT_ROOM_STATE_UPDATE', handleRoomUpdate);
      socket.off('ROOM_COUNTDOWN_TICK', handleCountdownTick);
      socket.off('NOREPEAT_SUBMIT_FEEDBACK', handleSubmitFeedback);
      socket.off('NOREPEAT_ROUND_ENDED', handleRoundEnded);
      socket.off('NOREPEAT_MATCH_ENDED', handleMatchEnded);
      socket.off('ROOM_CHAT_MESSAGE', handleChatMessage);
      socket.off('ROOM_KICKED', handleRoomKicked);
      socket.off('SOCKET_ERROR', handleSocketError);
    };
  }, [user, authLoading, refreshUser]);

  const joinQueue = useCallback((mode: GameMode, category: NoRepeatCategoryId = 'ALL') => {
    setError(null);
    setMatchEnded(null);
    socketService.joinNoRepeatQueue(mode, category);
  }, []);

  const leaveQueue = useCallback(() => {
    socketService.leaveQueue();
    setQueueStatus(null);
  }, []);

  const createPrivateRoom = useCallback((settings?: Partial<NoRepeatRoomSettings>) => {
    setError(null);
    setMatchEnded(null);
    socketService.createNoRepeatPrivateRoom(settings);
  }, []);

  const joinRoomByCode = useCallback((roomCode: string) => {
    setError(null);
    setMatchEnded(null);
    socketService.joinRoom(roomCode);
  }, []);

  const leaveRoom = useCallback(() => {
    socketService.leaveRoom();
    setNoRepeatRoom(null);
    setCountdownRemaining(null);
    setSubmitFeedback(null);
    setLastRoundResult(null);
    setMatchEnded(null);
  }, []);

  const toggleReady = useCallback((isReady: boolean) => {
    socketService.toggleReady(isReady);
  }, []);

  const addGuestPlayer = useCallback(() => {
    socketService.addGuestPlayer();
  }, []);

  const startMatch = useCallback(() => {
    setError(null);
    socketService.startMatch();
  }, []);

  const kickPlayer = useCallback((targetUserId: string) => {
    socketService.kickPlayer(targetUserId);
  }, []);

  const sendChatMessage = useCallback((text: string) => {
    socketService.sendChatMessage(text);
  }, []);

  const updateSettings = useCallback((patch: Partial<NoRepeatRoomSettings>) => {
    socketService.updateNoRepeatSettings(patch);
  }, []);

  const submitAnswer = useCallback((answer: string) => {
    socketService.submitNoRepeatAnswer(answer);
  }, []);

  const resetRematch = useCallback(() => {
    setMatchEnded(null);
    setLastRoundResult(null);
    setSubmitFeedback(null);
    socketService.resetRematch();
  }, []);

  const dismissMatchEnded = useCallback(() => setMatchEnded(null), []);
  const clearError = useCallback(() => setError(null), []);
  const clearFeedback = useCallback(() => setSubmitFeedback(null), []);
  const dismissKickedNotice = useCallback(() => setKickedNotice(null), []);

  return (
    <NoRepeatGameContext.Provider
      value={{
        noRepeatRoom,
        queueStatus,
        countdownRemaining,
        submitFeedback,
        lastRoundResult,
        matchEnded,
        error,
        kickedNotice,
        joinQueue,
        leaveQueue,
        createPrivateRoom,
        joinRoomByCode,
        leaveRoom,
        toggleReady,
        addGuestPlayer,
        startMatch,
        kickPlayer,
        sendChatMessage,
        updateSettings,
        submitAnswer,
        resetRematch,
        dismissMatchEnded,
        clearError,
        clearFeedback,
        dismissKickedNotice,
      }}
    >
      {children}
    </NoRepeatGameContext.Provider>
  );
};

export function useNoRepeatGame(): NoRepeatGameContextType {
  const ctx = useContext(NoRepeatGameContext);
  if (!ctx) {
    throw new Error('useNoRepeatGame must be used within a NoRepeatGameProvider');
  }
  return ctx;
}
