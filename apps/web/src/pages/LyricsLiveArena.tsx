import { calculateLyricsRewards, getLyricsCategoryLabel } from '@wordchain/shared';
import { Bot, CheckCircle2, Clock, Crown, Flame, Trophy, Users } from 'lucide-react';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { LyricsGameplayView } from '../components/lyrics/LyricsGameplayView.js';
import { LyricsResultsView, LyricsReviewEntry } from '../components/lyrics/LyricsResultsView.js';
import { LyricsWaveform } from '../components/lyrics/LyricsWaveform.js';
import { useAuth } from '../context/AuthContext.js';
import { useLyricsGame } from '../context/LyricsGameContext.js';
import { loadLyricsWallet, recordLyricsRunRewards } from '../utils/lyricsWallet.js';

export const LyricsLiveArena: React.FC = () => {
  const { user } = useAuth();
  const {
    lyricsRoom,
    roundResult,
    roundHistory,
    countdownSec,
    matchWinner,
    submitAnswer,
    resetRematch,
    leaveRoom,
  } = useLyricsGame();

  const [nowMs, setNowMs] = useState(() => Date.now());
  const [wallet] = useState(() => loadLyricsWallet(user?.id));
  const rewardedMatchRef = useRef<string | null>(null);

  useEffect(() => {
    const id = window.setInterval(() => setNowMs(Date.now()), 120);
    return () => window.clearInterval(id);
  }, []);

  const me = lyricsRoom?.players.find((p) => p.userId === user?.id);

  // Record coins locally once per finished multiplayer match
  useEffect(() => {
    if (!lyricsRoom || lyricsRoom.status !== 'FINISHED' || !me) return;
    const matchKey = `${lyricsRoom.roomId}-${lyricsRoom.roundState?.roundNumber || roundHistory.length}-${me.score}`;
    if (rewardedMatchRef.current === matchKey) return;
    rewardedMatchRef.current = matchKey;

    const rewards = calculateLyricsRewards({
      mode: lyricsRoom.mode === 'RANKED' ? 'RANKED' : 'MULTIPLAYER',
      correctCount: me.correctCount,
      totalQuestions: Math.max(1, me.answeredCount),
      score: me.score,
      bestStreak: me.bestStreak,
    });

    recordLyricsRunRewards(user?.id, {
      coinsEarned: rewards.coinsEarned,
      score: me.score,
      correctCount: me.correctCount,
      answeredCount: me.answeredCount,
      bestStreak: me.bestStreak,
    });
  }, [lyricsRoom, me, roundHistory.length, user?.id]);

  const sortedStandings = useMemo(() => {
    if (!lyricsRoom) return [];
    return [...lyricsRoom.players].sort(
      (a, b) => b.score - a.score || b.correctCount - a.correctCount
    );
  }, [lyricsRoom]);

  if (!lyricsRoom || !user) return null;

  const isHost = lyricsRoom.hostUserId === user.id;
  const roundState = lyricsRoom.roundState;
  const timeLeftSec = roundState
    ? Math.max(0, (roundState.phaseDeadlineUtc - nowMs) / 1000)
    : undefined;

  const progressStates: ('pending' | 'current' | 'correct' | 'wrong')[] = roundState
    ? Array.from({ length: roundState.totalRounds }, (_, i) => {
        const past = roundHistory.find((r) => r.roundNumber === i + 1);
        if (past) {
          const myPast = past.outcomes.find((o) => o.userId === user.id);
          return myPast?.isCorrect ? 'correct' : 'wrong';
        }
        if (i + 1 === roundState.roundNumber) return 'current';
        return 'pending';
      })
    : [];

  // COUNTDOWN SCREEN (3 - 2 - 1)
  if (lyricsRoom.status === 'COUNTDOWN') {
    return (
      <div className="min-h-[100dvh] flex items-center justify-center px-3 sm:px-4 py-6 sm:py-8 pb-safe">
        <div className="w-full max-w-md rounded-[30px] bg-[#0B0816] border border-violet-500/30 p-10 text-center space-y-6 shadow-[0_24px_80px_rgba(124,58,237,0.3)] animate-fadeIn">
          <LyricsWaveform theme={wallet.equippedTheme} barCount={19} heightPx={68} animated />
          <div className="space-y-1">
            <span className="text-xs font-mono font-bold uppercase tracking-[0.2em] text-pink-300">
              {lyricsRoom.mode} · {getLyricsCategoryLabel(lyricsRoom.settings.category)}
            </span>
            <div className="text-7xl font-display font-black text-white animate-pulse">
              {countdownSec ?? 3}
            </div>
          </div>
          <p className="text-xs text-slate-400">
            {lyricsRoom.players.length} singers locked in — finish the lyrics fastest!
          </p>
        </div>
      </div>
    );
  }

  // FINAL MATCH RESULTS (Reference Image 3 + Multiplayer Standings)
  if (lyricsRoom.status === 'FINISHED') {
    const standings = matchWinner?.standings || sortedStandings;
    const myStanding = standings.find((p) => p.userId === user.id) || me;
    const myDelta = matchWinner?.deltas?.[user.id];
    const rankPointsDelta =
      lyricsRoom.mode === 'RANKED' && myDelta
        ? myDelta.expChange || myDelta.pointsChange || 0
        : null;

    const rewards = calculateLyricsRewards({
      mode: lyricsRoom.mode === 'RANKED' ? 'RANKED' : 'MULTIPLAYER',
      correctCount: myStanding?.correctCount || 0,
      totalQuestions: Math.max(1, myStanding?.answeredCount || roundHistory.length),
      score: myStanding?.score || 0,
      bestStreak: myStanding?.bestStreak || 0,
    });

    const reviewEntries: LyricsReviewEntry[] = roundHistory.map((r) => {
      const myOut = r.outcomes.find((o) => o.userId === user.id);
      return {
        roundNumber: r.roundNumber,
        songTitle: r.songTitle,
        artist: r.artist,
        year: r.year,
        lyricLine1: r.lyricLine1,
        lyricLine2: r.lyricLine2,
        correctAnswer: r.correctAnswer,
        pickedAnswer: myOut && !myOut.timedOut ? myOut.choiceText : null,
        isCorrect: Boolean(myOut?.isCorrect),
        pointsEarned: myOut?.pointsEarned || 0,
      };
    });

    const avgSec =
      myStanding && myStanding.answeredCount > 0
        ? myStanding.totalAnswerTimeMs / myStanding.answeredCount / 1000
        : 0;

    return (
      <div className="w-full min-w-0 min-h-[100dvh] px-3 sm:px-4 py-5 sm:py-8 pb-safe max-w-5xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6 items-start">
        <div className="lg:col-span-6">
          <LyricsResultsView
            modeLabel={lyricsRoom.mode === 'RANKED' ? 'RANKED MODE' : 'MULTIPLAYER'}
            totalScore={myStanding?.score || 0}
            correctCount={myStanding?.correctCount || 0}
            totalQuestions={myStanding?.answeredCount || roundHistory.length}
            bestStreak={myStanding?.bestStreak || 0}
            avgAnswerTimeSec={avgSec}
            xpEarned={myDelta?.accountXpEarned || rewards.xpEarned}
            coinsEarned={rewards.coinsEarned}
            rankPointsDelta={rankPointsDelta}
            reviewEntries={reviewEntries}
            playAgainLabel={
              lyricsRoom.mode === 'PRIVATE' && isHost ? 'REMATCH IN LOBBY' : 'BACK TO HUB'
            }
            onPlayAgain={() => {
              if (lyricsRoom.mode === 'PRIVATE' && isHost) {
                resetRematch();
              } else {
                leaveRoom();
              }
            }}
            onGoHome={leaveRoom}
          />
        </div>

        {/* Multiplayer Podium & Standings */}
        <div className="lg:col-span-6 rounded-[30px] bg-[#0B0816] border border-violet-500/25 p-6 space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono font-bold uppercase tracking-[0.16em] text-amber-400 flex items-center gap-2">
              <Trophy className="w-4 h-4" /> Final Match Standings
            </span>
            <span className="text-xs font-mono text-slate-400">Room {lyricsRoom.roomCode}</span>
          </div>

          <div className="space-y-2.5">
            {standings.map((p, idx) => {
              const isMe = p.userId === user.id;
              const isBot = p.userId.startsWith('guest-bot-');
              return (
                <div
                  key={p.userId}
                  className={`rounded-2xl px-4 py-3.5 border flex items-center justify-between gap-3 ${
                    isMe
                      ? 'bg-violet-600/20 border-violet-400/50'
                      : 'bg-[#16102B] border-white/[0.06]'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span
                      className={`w-8 h-8 rounded-xl font-mono font-black text-sm flex items-center justify-center shrink-0 ${
                        idx === 0
                          ? 'bg-amber-400 text-slate-950'
                          : idx === 1
                          ? 'bg-slate-300 text-slate-950'
                          : idx === 2
                          ? 'bg-orange-500 text-white'
                          : 'bg-white/[0.07] text-slate-400'
                      }`}
                    >
                      #{idx + 1}
                    </span>
                    <div className="min-w-0">
                      <div className="font-bold text-sm text-white truncate flex items-center gap-1.5">
                        {idx === 0 && <Crown className="w-4 h-4 text-amber-400 shrink-0" />}
                        {isBot && <Bot className="w-3.5 h-3.5 text-cyan-300 shrink-0" />}
                        <span>{p.username}</span>
                      </div>
                      <span className="text-xs text-slate-400">
                        {p.correctCount}/{p.answeredCount} correct · 🔥 {p.bestStreak} best streak
                      </span>
                    </div>
                  </div>
                  <span className="font-mono font-black text-lg text-amber-400 shrink-0">
                    {p.score.toLocaleString()}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  // LIVE QUESTION / ROUND_RESULT SCREEN
  const isRevealed = roundState?.phase === 'ROUND_RESULT' && Boolean(roundResult);
  const myLastOutcome = roundResult?.outcomes.find((o) => o.userId === user.id);

  return (
    <div className="w-full min-w-0 min-h-[100dvh] px-3 sm:px-4 py-4 sm:py-6 pb-safe max-w-5xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-6 items-start">
      <div className="lg:col-span-7">
        {roundState && (
          <LyricsGameplayView
            modeTitle={lyricsRoom.mode === 'RANKED' ? 'RANKED MODE' : 'MULTIPLAYER'}
            questionNumber={roundState.roundNumber}
            totalQuestions={roundState.totalRounds}
            progressStates={progressStates}
            score={me?.score || 0}
            streak={me?.currentStreak || 0}
            timeLeftSec={roundState.phase === 'QUESTION' ? timeLeftSec : 0}
            timeLimitSec={roundState.phaseDurationSec}
            lyricLine1={roundState.lyricLine1}
            lyricLine2={roundState.lyricLine2}
            difficulty={roundState.difficulty}
            badgeHint={
              roundState.artistHint
                ? roundState.artistHint.toLowerCase() === roundState.eraLabel.toLowerCase()
                  ? roundState.artistHint
                  : `${roundState.artistHint} · ${roundState.eraLabel}`
                : roundState.eraLabel
            }
            choices={roundState.choices}
            selectedChoiceIndex={lyricsRoom.myChoiceIndex ?? null}
            revealedCorrectIndex={isRevealed && roundResult ? roundResult.correctIndex : null}
            revealedSongMeta={
              isRevealed && roundResult
                ? {
                    songTitle: roundResult.songTitle,
                    artist: roundResult.artist,
                    year: roundResult.year,
                  }
                : null
            }
            canUse5050={false}
            onSelectChoice={submitAnswer}
            onExit={leaveRoom}
            waveformTheme={wallet.equippedTheme}
            pointsDeltaFlash={isRevealed && myLastOutcome?.isCorrect ? myLastOutcome.pointsEarned : null}
            lockedWaitBanner={
              isRevealed
                ? `Next song in ${Math.max(1, Math.ceil(timeLeftSec || 2))}s...`
                : lyricsRoom.myChoiceIndex !== undefined
                ? 'Locked in! Waiting for other singers...'
                : undefined
            }
          />
        )}
      </div>

      {/* Live Contender Race Panel */}
      <aside className="lg:col-span-5 rounded-[28px] bg-[#0B0816] border border-violet-500/20 p-5 space-y-4">
        <div className="flex items-center justify-between">
          <span className="text-xs font-mono font-bold uppercase tracking-[0.16em] text-violet-300 flex items-center gap-2">
            <Users className="w-4 h-4" /> Live Singers ({lyricsRoom.players.length})
          </span>
          <span className="text-[11px] font-mono text-slate-400">
            {lyricsRoom.mode} · {lyricsRoom.roomCode}
          </span>
        </div>

        <div className="space-y-2">
          {sortedStandings.map((p, idx) => {
            const isMe = p.userId === user.id;
            const roundOutcome = isRevealed
              ? roundResult?.outcomes.find((o) => o.userId === p.userId)
              : undefined;

            return (
              <div
                key={p.userId}
                className={`rounded-2xl px-3.5 py-2.5 border flex items-center justify-between gap-2 transition-all ${
                  isMe
                    ? 'bg-violet-600/20 border-violet-400/50'
                    : 'bg-[#16102B] border-white/[0.06]'
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="font-mono font-black text-xs text-slate-400 w-5">#{idx + 1}</span>
                  <div className="min-w-0">
                    <div className="font-bold text-xs sm:text-sm text-white truncate">
                      {p.username}
                    </div>
                    <div className="flex items-center gap-2 text-[11px] text-slate-400">
                      <span className="flex items-center gap-0.5 text-orange-400 font-mono">
                        <Flame className="w-3 h-3" /> {p.currentStreak}
                      </span>
                      {roundOutcome ? (
                        <span
                          className={
                            roundOutcome.isCorrect ? 'text-emerald-400 font-bold' : 'text-rose-400'
                          }
                        >
                          {roundOutcome.isCorrect ? `+${roundOutcome.pointsEarned}` : 'Miss'}
                        </span>
                      ) : p.hasAnsweredCurrent ? (
                        <span className="text-cyan-300 flex items-center gap-0.5">
                          <CheckCircle2 className="w-3 h-3" /> Locked
                        </span>
                      ) : (
                        <span className="text-slate-500 flex items-center gap-0.5">
                          <Clock className="w-3 h-3" /> Thinking
                        </span>
                      )}
                    </div>
                  </div>
                </div>
                <span className="font-mono font-black text-sm text-amber-400 shrink-0">
                  {p.score.toLocaleString()}
                </span>
              </div>
            );
          })}
        </div>
      </aside>
    </div>
  );
};
