import {
  DEFAULT_MATH_DIFFICULTY,
  getLyricsCategoryLabel,
  getTriviaCategoryLabel,
  MATH_DIFFICULTY_CONFIGS,
  NOREPEAT_CATEGORIES,
} from '@wordchain/shared';
import { Brain, Calculator, CheckCircle2, Crown, Fingerprint, Music, ShieldBan, Swords, Users, X } from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { useChessGame } from '../../context/ChessGameContext.js';
import { useGame } from '../../context/GameContext.js';
import { useImpostorGame } from '../../context/ImpostorGameContext.js';
import { useLyricsGame } from '../../context/LyricsGameContext.js';
import { useMathGame } from '../../context/MathGameContext.js';
import { useNoRepeatGame } from '../../context/NoRepeatGameContext.js';
import { useTriviaGame } from '../../context/TriviaGameContext.js';

export const QueueModal: React.FC = () => {
  const { queueStatus, matchFoundNotice, currentRoom, leaveQueue } = useGame();
  const {
    queueStatus: mathQueueStatus,
    matchFound: mathMatchFound,
    mathRoom,
    leaveQueue: leaveMathQueue,
  } = useMathGame();
  const {
    queueStatus: chessQueueStatus,
    matchFound: chessMatchFound,
    chessRoom,
    leaveQueue: leaveChessQueue,
  } = useChessGame();
  const {
    queueStatus: impostorQueueStatus,
    matchFoundNotice: impostorMatchFound,
    impostorRoom,
    leaveQueue: leaveImpostorQueue,
  } = useImpostorGame();
  const {
    queueStatus: triviaQueueStatus,
    matchFound: triviaMatchFound,
    triviaRoom,
    leaveQueue: leaveTriviaQueue,
  } = useTriviaGame();
  const {
    queueStatus: lyricsQueueStatus,
    matchFound: lyricsMatchFound,
    lyricsRoom,
    leaveQueue: leaveLyricsQueue,
  } = useLyricsGame();
  const {
    queueStatus: noRepeatQueueStatus,
    noRepeatRoom,
    leaveQueue: leaveNoRepeatQueue,
  } = useNoRepeatGame();
  const [elapsedSec, setElapsedSec] = useState(0);
  const [countdownRemaining, setCountdownRemaining] = useState(3);

  const isMathQueue = !!mathQueueStatus?.inQueue;
  const isChessQueue = !!chessQueueStatus?.inQueue;
  const isImpostorQueue = !!impostorQueueStatus?.inQueue;
  const isTriviaQueue = !!triviaQueueStatus?.inQueue;
  const isLyricsQueue = !!lyricsQueueStatus?.inQueue;
  const isNoRepeatQueue = !!noRepeatQueueStatus?.inQueue;
  const activeQueue = isMathQueue
    ? mathQueueStatus
    : isChessQueue
    ? chessQueueStatus
    : isImpostorQueue
    ? impostorQueueStatus
    : isTriviaQueue
    ? triviaQueueStatus
    : isLyricsQueue
    ? lyricsQueueStatus
    : isNoRepeatQueue
    ? noRepeatQueueStatus
    : queueStatus;
  const activeMatchFound =
    lyricsMatchFound || triviaMatchFound || chessMatchFound || mathMatchFound || impostorMatchFound || matchFoundNotice;
  const isMathActive = isMathQueue || !!mathMatchFound;
  const isChessActive = isChessQueue || !!chessMatchFound;
  const isImpostorActive = isImpostorQueue || !!impostorMatchFound;
  const isTriviaActive = isTriviaQueue || !!triviaMatchFound;
  const isLyricsActive = isLyricsQueue || !!lyricsMatchFound;
  const isNoRepeatActive = isNoRepeatQueue;

  useEffect(() => {
    if (!activeQueue?.inQueue) {
      setElapsedSec(0);
      return;
    }

    const interval = setInterval(() => {
      setElapsedSec((s) => s + 1);
    }, 1000);

    return () => clearInterval(interval);
  }, [activeQueue?.inQueue]);

  // Handle Match Found 3-second countdown
  useEffect(() => {
    if (!activeMatchFound) {
      setCountdownRemaining(3);
      return;
    }

    setCountdownRemaining(activeMatchFound.countdownSec || 3);

    const interval = setInterval(() => {
      setCountdownRemaining((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [activeMatchFound]);

  // If in live match or nothing to show, dismiss modal immediately
  if (
    currentRoom?.status === 'IN_PROGRESS' ||
    mathRoom?.status === 'IN_PROGRESS' ||
    chessRoom?.status === 'IN_PROGRESS' ||
    impostorRoom?.status === 'IN_PROGRESS' ||
    triviaRoom?.status === 'IN_PROGRESS' ||
    lyricsRoom?.status === 'IN_PROGRESS' ||
    noRepeatRoom?.status === 'IN_PROGRESS' ||
    noRepeatRoom?.status === 'COUNTDOWN' ||
    (!activeQueue?.inQueue && !activeMatchFound)
  ) {
    return null;
  }

  const formatElapsed = (sec: number) => {
    const mins = Math.floor(sec / 60);
    const secs = sec % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const isMatched = !!activeMatchFound;
  const isRanked = activeQueue?.mode === 'RANKED';

  const handleCancelSearch = () => {
    if (isMathQueue) {
      leaveMathQueue();
    } else if (isChessQueue) {
      leaveChessQueue();
    } else if (isImpostorQueue) {
      leaveImpostorQueue();
    } else if (isTriviaQueue) {
      leaveTriviaQueue();
    } else if (isLyricsQueue) {
      leaveLyricsQueue();
    } else if (isNoRepeatQueue) {
      leaveNoRepeatQueue();
    } else {
      leaveQueue();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#03050A]/85 backdrop-blur-xl animate-fadeIn">
      <div className="relative w-full max-w-sm obsidian-panel rounded-3xl p-6 sm:p-8 shadow-obsidian flex flex-col items-center text-center space-y-6 overflow-hidden">
        <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-amber-300 via-violet-500 to-cyan-400" />
        {/* Glow backdrop */}
        <div
          className={`absolute top-0 w-64 h-64 rounded-full blur-3xl pointer-events-none transition-all duration-700 ${
            isMatched
              ? 'bg-emerald-500/20'
              : isNoRepeatActive
              ? 'bg-orange-500/25'
              : isLyricsActive
              ? 'bg-fuchsia-500/25'
              : isTriviaActive
              ? 'bg-violet-500/25'
              : isImpostorActive
              ? 'bg-rose-600/25'
              : isMathActive
              ? 'bg-amber-500/20'
              : isChessActive
              ? 'bg-emerald-500/20'
              : isRanked
              ? 'bg-indigo-500/25'
              : 'bg-accent-primary/20'
          }`}
        />

        {/* Radar Ring / Found Checkmark */}
        <div className="relative z-10 flex items-center justify-center">
          {isMatched ? (
            <div className="w-20 h-20 rounded-2xl bg-gradient-to-tr from-emerald-500 to-teal-400 flex items-center justify-center shadow-glowEmerald animate-pop">
              <CheckCircle2 className="w-10 h-10 text-slate-950" />
            </div>
          ) : (
            <div className="relative w-20 h-20 flex items-center justify-center">
              {/* Pulsing radar waves */}
              <div className="absolute inset-0 rounded-full border-2 border-accent-secondary/40 animate-ping" />
              <div className="absolute inset-2 rounded-full border border-accent-primary/60 animate-pulse" />
              <div className="w-16 h-16 rounded-2xl bg-slate-900 border border-slate-700 flex items-center justify-center text-accent-secondary shadow-glow">
                {isNoRepeatActive ? (
                  <ShieldBan className="w-7 h-7 text-orange-400" />
                ) : isLyricsActive ? (
                  <Music className="w-7 h-7 text-fuchsia-400" />
                ) : isTriviaActive ? (
                  <Brain className="w-7 h-7 text-violet-400" />
                ) : isImpostorActive ? (
                  <Fingerprint className="w-7 h-7 text-rose-400" />
                ) : isMathActive ? (
                  <Calculator className="w-7 h-7 text-amber-400" />
                ) : isChessActive ? (
                  <Crown className="w-7 h-7 text-emerald-400" />
                ) : isRanked ? (
                  <Swords className="w-7 h-7 text-indigo-400" />
                ) : (
                  <Users className="w-7 h-7" />
                )}
              </div>
            </div>
          )}
        </div>

        {/* Text information */}
        <div className="relative z-10 space-y-1.5">
          <span className="text-xs font-mono font-bold uppercase tracking-wider text-accent-secondary">
            {isMatched
              ? 'Match Confirmed'
              : `${
                  isNoRepeatActive
                    ? 'Do Not Repeat'
                    : isLyricsActive
                    ? 'Guess The Lyrics'
                    : isTriviaActive
                    ? 'TriviaLab'
                    : isImpostorActive
                    ? 'Who Is The Impostor'
                    : isMathActive
                    ? 'MathBlitz'
                    : isChessActive
                    ? 'Chess'
                    : 'WordChain'
                } · ${isImpostorActive ? 'Unranked Casual' : isRanked ? 'Ranked' : 'Casual'} Queue`}
          </span>
          <h3 className="text-xl sm:text-2xl font-black text-white">
            {isMatched ? 'Match Found!' : isRanked ? 'Finding Opponents...' : 'Searching for Players...'}
          </h3>
          <p className="text-xs text-slate-400">
            {isMatched
              ? `Entering Arena in ${countdownRemaining > 0 ? countdownRemaining : 1} second${countdownRemaining === 1 ? '' : 's'}`
              : isNoRepeatActive
              ? `Matching 2 to 8 players for Do Not Repeat (${
                  noRepeatQueueStatus?.category && noRepeatQueueStatus.category !== 'ALL'
                    ? NOREPEAT_CATEGORIES.find((c) => c.id === noRepeatQueueStatus.category)?.label ||
                      noRepeatQueueStatus.category
                    : 'All Mixed'
                }).`
              : isLyricsActive
              ? `Assembling 2 to 8 singers for Guess The Lyrics (${getLyricsCategoryLabel(
                  lyricsQueueStatus?.lyricsCategory || 'ALL_RANDOM'
                )}).`
              : isTriviaActive
              ? `Assembling 2 to 8 contenders for TriviaLab (${getTriviaCategoryLabel(
                  triviaQueueStatus?.triviaCategory || 'MIXED'
                )}).`
              : isImpostorActive
              ? 'Gathering 3 to 10 human agents in automatic 🕶️ Blind Mode (roles & categories hidden). Zero AI bots.'
              : isChessActive
              ? `Matching players for ${chessQueueStatus?.chessVariant || '2P'} Sovereign Chess (${isRanked ? 'Ranked MMR' : 'Casual'}).`
              : isMathActive
              ? isRanked
                ? `Pairing 2 to 6 players within your MathBlitz MMR window (Balanced Ops${
                    mathQueueStatus?.difficulty
                      ? ` · ${MATH_DIFFICULTY_CONFIGS[mathQueueStatus.difficulty].label} ${
                          MATH_DIFFICULTY_CONFIGS[mathQueueStatus.difficulty].minNumber
                        }–${MATH_DIFFICULTY_CONFIGS[mathQueueStatus.difficulty].maxNumber}`
                      : ''
                  }).`
                : `Pairing 2 to 6 players for MathBlitz (${mathQueueStatus?.operationMode || 'MIXED'} · ${
                    MATH_DIFFICULTY_CONFIGS[mathQueueStatus?.difficulty || DEFAULT_MATH_DIFFICULTY].label
                  } ${MATH_DIFFICULTY_CONFIGS[mathQueueStatus?.difficulty || DEFAULT_MATH_DIFFICULTY].minNumber}–${
                    MATH_DIFFICULTY_CONFIGS[mathQueueStatus?.difficulty || DEFAULT_MATH_DIFFICULTY].maxNumber
                  }).`
              : isRanked
              ? 'Pairing you with 2 to 4 scholars within your Academic MMR window.'
              : 'Pairing you with 2 to 4 players for a casual word chain match.'}
          </p>
        </div>

        {/* Queue Metrics */}
        {!isMatched && (
          <div className="relative z-10 w-full bg-slate-900/80 border border-slate-800 rounded-2xl p-3.5 flex items-center justify-around font-mono text-xs">
            <div className="flex flex-col items-center">
              <span className="text-[10px] uppercase text-slate-500 font-bold">Elapsed</span>
              <span className="text-sm font-extrabold text-slate-200">{formatElapsed(elapsedSec)}</span>
            </div>
            <div className="h-6 w-px bg-slate-800" />
            <div className="flex flex-col items-center">
              <span className="text-[10px] uppercase text-slate-500 font-bold">Est. Wait</span>
              <span className="text-sm font-extrabold text-emerald-400">
                ~{activeQueue?.estimatedWaitSec || 3}s
              </span>
            </div>
            <div className="h-6 w-px bg-slate-800" />
            <div className="flex flex-col items-center">
              <span className="text-[10px] uppercase text-slate-500 font-bold">Queue Pos</span>
              <span className="text-sm font-extrabold text-indigo-400">
                #{activeQueue?.position || 1}
              </span>
            </div>
          </div>
        )}

        {/* Cancel button */}
        {!isMatched && (
          <button
            onClick={handleCancelSearch}
            className="relative z-10 w-full py-2.5 rounded-xl text-xs font-bold bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white border border-slate-700 transition-colors flex items-center justify-center gap-1.5"
          >
            <X className="w-3.5 h-3.5" />
            <span>Cancel Search</span>
          </button>
        )}
      </div>
    </div>
  );
};
