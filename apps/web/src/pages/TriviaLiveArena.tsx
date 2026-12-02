import { TRIVIA_MAX_SCORE } from '@wordchain/shared';
import {
  AlertCircle,
  Bot,
  Brain,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  Crown,
  FastForward,
  Lock,
  LogOut,
  Send,
  Sparkles,
  Trophy,
  Volume2,
  VolumeX,
  XCircle,
} from 'lucide-react';
import React, { useEffect, useRef, useState } from 'react';
import { PostMatchModal } from '../components/game/PostMatchModal.js';
import { StakeMatrixPanel } from '../components/trivia/StakeMatrixPanel.js';
import { OpenMicControlBar } from '../components/voice/OpenMicControlBar.js';
import { useAuth } from '../context/AuthContext.js';
import { useTriviaGame } from '../context/TriviaGameContext.js';
import { soundManager } from '../utils/sound.js';

export const TriviaLiveArena: React.FC = () => {
  const { user } = useAuth();
  const {
    triviaRoom,
    roundResult,
    countdownSec,
    matchWinner,
    error,
    clearError,
    submitWager,
    submitAnswer,
    skipAnswer,
    leaveRoom,
    resetRematch,
  } = useTriviaGame();

  const [answerInput, setAnswerInput] = useState('');
  const [remainingMs, setRemainingMs] = useState(0);
  const [muted, setMuted] = useState(soundManager.getMuted());
  const [copiedSummary, setCopiedSummary] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const roundState = triviaRoom?.roundState;
  const me = triviaRoom?.players.find((p) => p.userId === user?.id);

  // Sync phase timer smoothly with server deadline
  useEffect(() => {
    if (!roundState?.phaseDeadlineUtc) {
      setRemainingMs(0);
      return;
    }
    const offset = roundState.serverNowUtc - Date.now();
    const tick = () => {
      setRemainingMs(Math.max(0, roundState.phaseDeadlineUtc - (Date.now() + offset)));
    };
    tick();
    const id = window.setInterval(tick, 100);
    return () => window.clearInterval(id);
  }, [
    roundState?.roundNumber,
    roundState?.phase,
    roundState?.phaseDeadlineUtc,
    roundState?.serverNowUtc,
  ]);

  // Reset input & auto-focus when answering opens
  useEffect(() => {
    if (roundState?.phase === 'WAGERING') {
      setAnswerInput('');
    } else if (roundState?.phase === 'ANSWERING') {
      setAnswerInput('');
      window.setTimeout(() => inputRef.current?.focus(), 60);
    }
  }, [roundState?.roundNumber, roundState?.phase]);

  if (!triviaRoom || !user) return null;

  const isHost = triviaRoom.hostUserId === user.id;
  const sortedPlayers = [...triviaRoom.players].sort(
    (a, b) => b.score - a.score || b.correctCount - a.correctCount
  );
  const myRank = sortedPlayers.findIndex((p) => p.userId === user.id) + 1;

  const totalPhaseMs = Math.max(1000, (roundState?.phaseDurationSec || 12) * 1000);
  const progressPct = Math.min(100, Math.max(0, (remainingMs / totalPhaseMs) * 100));
  const remainingSecDisplay = Math.ceil(remainingMs / 1000);
  const isUrgent =
    (roundState?.phase === 'WAGERING' || roundState?.phase === 'ANSWERING') && remainingMs <= 5000;

  const handleAnswerSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = answerInput.trim();
    if (!trimmed || me?.hasAnswered) return;
    submitAnswer(trimmed);
  };

  const handleToggleMute = () => {
    setMuted(soundManager.toggleMute());
  };

  const handleCopyScoreSummary = () => {
    if (!me) return;
    const tiles = me.chipHistory
      .map((c) => `${c.correct ? '🟩' : '🟥'}${c.wager}`)
      .join(' ');
    const text = `CEO Labs · TriviaLab (${triviaRoom.settings.category})\nScore: ${me.score}/${TRIVIA_MAX_SCORE} · Rank #${myRank}/${triviaRoom.players.length}\n${tiles}`;
    navigator.clipboard?.writeText(text).catch(() => {});
    setCopiedSummary(true);
    setTimeout(() => setCopiedSummary(false), 2000);
  };

  return (
    <div className="min-h-screen flex flex-col bg-transparent text-slate-100">
      {/* Top Executive Telemetry Bar */}
      <header className="sticky top-0 z-30 border-b border-white/[0.08] bg-[#05070E]/90 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 h-14 sm:h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 sm:gap-3.5 min-w-0">
            <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-gradient-to-br from-violet-500 to-amber-500 flex items-center justify-center text-slate-950 shrink-0 shadow-glow">
              <Brain className="w-4 h-4 sm:w-5 sm:h-5" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="font-black text-sm sm:text-base text-white tracking-tight">
                  TriviaLab
                </span>
                <span className="px-2 py-0.5 rounded-md bg-violet-500/15 border border-violet-400/30 text-[10px] font-mono font-bold text-violet-300 uppercase">
                  {triviaRoom.mode}
                </span>
              </div>
              <div className="flex items-center gap-2 text-[10px] font-mono text-slate-400">
                <span>
                  Briefing {roundState?.roundNumber || 0}/{roundState?.totalRounds || 10}
                </span>
                <span>·</span>
                <span className="text-amber-300 font-bold">
                  Score {me?.score ?? 0}/{TRIVIA_MAX_SCORE}
                </span>
                <span className="hidden sm:inline">·</span>
                <span className="hidden sm:inline text-emerald-300 font-bold">Rank #{myRank}</span>
              </div>
            </div>
          </div>

          {/* 10-Round Mini Progress Dots */}
          <div className="hidden md:flex items-center gap-1.5">
            {Array.from({ length: 10 }, (_, idx) => {
              const rNum = idx + 1;
              const chip = me?.chipHistory.find((c) => c.roundNumber === rNum);
              const isCurrent = roundState?.roundNumber === rNum;
              return (
                <div
                  key={rNum}
                  className={`w-6 h-6 rounded-lg font-mono text-[10px] font-black flex items-center justify-center border transition-all ${
                    chip
                      ? chip.correct
                        ? 'bg-emerald-500/20 border-emerald-400/50 text-emerald-300'
                        : 'bg-rose-500/15 border-rose-500/40 text-rose-300'
                      : isCurrent
                      ? 'bg-violet-500/25 border-violet-400 text-white scale-110 shadow-glow'
                      : 'bg-slate-900 border-slate-800 text-slate-600'
                  }`}
                  title={chip ? `R${rNum}: Staked ${chip.wager} (${chip.correct ? 'Correct' : 'Miss'})` : `Round ${rNum}`}
                >
                  {chip ? chip.wager : rNum}
                </div>
              );
            })}
          </div>

          {/* Right Controls */}
          <div className="flex items-center gap-2">
            <button
              onClick={handleToggleMute}
              className="p-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-300 transition-colors cursor-pointer"
              title={muted ? 'Unmute Audio' : 'Mute Audio'}
            >
              {muted ? <VolumeX className="w-4 h-4 text-rose-400" /> : <Volume2 className="w-4 h-4 text-emerald-400" />}
            </button>

            <button
              onClick={leaveRoom}
              className="px-3 py-2 rounded-xl bg-slate-900 hover:bg-rose-500/20 border border-slate-800 hover:border-rose-500/40 text-xs font-bold text-slate-300 hover:text-rose-300 flex items-center gap-1.5 transition-all cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Exit</span>
            </button>
          </div>
        </div>

        {/* Precision Linear Phase Progress Bar */}
        {(roundState?.phase === 'WAGERING' || roundState?.phase === 'ANSWERING') && (
          <div className="h-1 w-full bg-slate-900 overflow-hidden">
            <div
              className={`h-full transition-all duration-100 ${
                isUrgent
                  ? 'bg-rose-500 animate-pulse'
                  : roundState.phase === 'WAGERING'
                  ? 'bg-gradient-to-r from-violet-500 to-amber-400'
                  : 'bg-gradient-to-r from-cyan-400 to-violet-500'
              }`}
              style={{ width: `${progressPct}%` }}
            />
          </div>
        )}
      </header>

      {/* Main Content Grid */}
      <div className="flex-1 max-w-7xl w-full mx-auto px-3 sm:px-6 py-4 sm:py-6 grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* LEFT / CENTER STAGE (8 cols) */}
        <div className="lg:col-span-8 space-y-5">
          {error && (
            <div className="rounded-2xl bg-rose-950/50 border border-rose-500/40 px-4 py-2.5 flex items-center justify-between text-xs text-rose-200">
              <div className="flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
                <span>{error}</span>
              </div>
              <button onClick={clearError} className="font-bold text-rose-300 hover:text-white">
                Dismiss
              </button>
            </div>
          )}

          {/* COUNTDOWN STATE */}
          {triviaRoom.status === 'COUNTDOWN' && (
            <div className="rounded-3xl bg-[#0B101E] border border-slate-800 p-10 sm:p-14 text-center space-y-4 shadow-2xl">
              <span className="text-xs font-mono font-black uppercase tracking-[0.22em] text-amber-400">
                Initializing 10-Round Briefing Deck
              </span>
              <div className="text-7xl sm:text-8xl font-mono font-black text-white animate-pop">
                {countdownSec ?? 3}
              </div>
              <p className="text-xs sm:text-sm text-slate-400 max-w-md mx-auto">
                Inspect each Theme Clue carefully, deploy chips <strong className="text-white">1–10</strong> strategically, and lock your answers before the clock expires.
              </p>
            </div>
          )}

          {/* WAGERING BRIEFING STAGE */}
          {triviaRoom.status === 'IN_PROGRESS' && roundState?.phase === 'WAGERING' && me && (
            <div className="rounded-3xl bg-[#0B101E] border border-slate-800/90 p-5 sm:p-7 space-y-6 shadow-2xl relative overflow-hidden">
              <div className="absolute -top-24 -right-24 w-72 h-72 bg-violet-500/12 blur-3xl rounded-full pointer-events-none" />

              {/* Round & Clock Header */}
              <div className="relative z-10 flex items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="px-2.5 py-1 rounded-lg bg-violet-500/20 border border-violet-400/35 text-[11px] font-mono font-black uppercase tracking-wider text-violet-200">
                    Phase 1 · Secret Wager
                  </span>
                  <span className="px-2.5 py-1 rounded-lg bg-slate-900 border border-slate-800 text-[11px] font-mono font-bold text-amber-300 uppercase">
                    {roundState.categoryLabel}
                  </span>
                  <span className="px-2 py-1 rounded-lg bg-slate-900 border border-slate-800 text-[10px] font-mono text-slate-400 uppercase">
                    {roundState.difficulty}
                  </span>
                </div>

                <div
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl font-mono font-black text-sm border ${
                    isUrgent
                      ? 'bg-rose-500/20 border-rose-500/50 text-rose-300 animate-urgent'
                      : 'bg-slate-950 border-slate-800 text-white'
                  }`}
                >
                  <Clock className="w-4 h-4 text-amber-400" />
                  <span>{remainingSecDisplay}s</span>
                </div>
              </div>

              {/* Cryptic Theme Clue Dossier Card */}
              <div className="relative z-10 rounded-2xl bg-slate-950/90 border border-slate-800 p-6 sm:p-8 text-center space-y-2.5">
                <span className="text-[10px] font-mono font-bold uppercase tracking-[0.22em] text-slate-500 block">
                  Briefing #{roundState.roundNumber} Theme Clue
                </span>
                <h2 className="text-2xl sm:text-4xl font-black text-white tracking-tight">
                  {roundState.themeClue}
                </h2>
                <p className="text-xs text-slate-400 max-w-lg mx-auto">
                  Question remains sealed until every contender locks a stake. Missing the clock auto-assigns your lowest remaining chip.
                </p>
              </div>

              {/* 1-10 Tactical Stake Matrix */}
              <div className="relative z-10">
                <StakeMatrixPanel
                  availableWagers={me.availableWagers}
                  chipHistory={me.chipHistory}
                  lockedWager={triviaRoom.myWager}
                  currentScore={me.score}
                  disabled={me.hasWagered}
                  onSelectWager={submitWager}
                />
              </div>

              {me.hasWagered && (
                <div className="relative z-10 rounded-xl bg-violet-500/10 border border-violet-400/30 px-4 py-3 flex items-center justify-center gap-2 text-xs font-mono font-bold text-violet-200">
                  <Lock className="w-3.5 h-3.5 text-amber-400" />
                  <span>
                    Stake locked at <strong className="text-amber-300">+{triviaRoom.myWager} pts</strong> — waiting for remaining contenders...
                  </span>
                </div>
              )}
            </div>
          )}

          {/* ANSWER EXECUTION STAGE */}
          {triviaRoom.status === 'IN_PROGRESS' && roundState?.phase === 'ANSWERING' && me && (
            <div className="rounded-3xl bg-[#0B101E] border border-slate-800/90 p-5 sm:p-7 space-y-6 shadow-2xl relative overflow-hidden">
              <div className="absolute -top-24 -right-24 w-72 h-72 bg-cyan-500/10 blur-3xl rounded-full pointer-events-none" />

              {/* Header */}
              <div className="relative z-10 flex items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="px-2.5 py-1 rounded-lg bg-cyan-500/15 border border-cyan-400/35 text-[11px] font-mono font-black uppercase tracking-wider text-cyan-200">
                    Phase 2 · Execute Answer
                  </span>
                  <span className="px-2.5 py-1 rounded-lg bg-slate-900 border border-slate-800 text-[11px] font-mono font-bold text-slate-300 uppercase">
                    {roundState.categoryLabel} · {roundState.themeClue}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <div className="px-3 py-1.5 rounded-xl bg-amber-500/15 border border-amber-400/40 font-mono font-black text-xs text-amber-300">
                    STAKED +{triviaRoom.myWager ?? 1}
                  </div>
                  <div
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl font-mono font-black text-sm border ${
                      isUrgent
                        ? 'bg-rose-500/20 border-rose-500/50 text-rose-300 animate-urgent'
                        : 'bg-slate-950 border-slate-800 text-white'
                    }`}
                  >
                    <Clock className="w-4 h-4 text-cyan-400" />
                    <span>{remainingSecDisplay}s</span>
                  </div>
                </div>
              </div>

              {/* Question Prompt */}
              <div className="relative z-10 rounded-2xl bg-slate-950/90 border border-slate-800 p-6 sm:p-8 space-y-2">
                <span className="text-[10px] font-mono uppercase tracking-[0.2em] text-slate-500 font-bold">
                  Briefing #{roundState.roundNumber} Prompt
                </span>
                <p className="text-xl sm:text-2xl font-bold text-white leading-snug">
                  {roundState.prompt}
                </p>
              </div>

              {/* Answer Form */}
              {!me.hasAnswered ? (
                <form onSubmit={handleAnswerSubmit} className="relative z-10 space-y-3">
                  <div className="flex flex-col sm:flex-row gap-2.5">
                    <input
                      ref={inputRef}
                      type="text"
                      value={answerInput}
                      onChange={(e) => setAnswerInput(e.target.value)}
                      maxLength={120}
                      placeholder="Type your answer (minor typos & articles forgiven)..."
                      className="flex-1 px-4 py-3.5 rounded-2xl bg-slate-950 border border-slate-700 focus:border-violet-400 outline-none text-base font-semibold text-white placeholder:text-slate-500"
                    />
                    <button
                      type="submit"
                      disabled={!answerInput.trim()}
                      className="px-6 py-3.5 rounded-2xl bg-gradient-to-r from-violet-500 to-amber-500 hover:from-violet-400 hover:to-amber-400 disabled:opacity-40 text-slate-950 font-black text-sm flex items-center justify-center gap-2 transition-all cursor-pointer shrink-0"
                    >
                      <Send className="w-4 h-4" />
                      <span>Submit</span>
                    </button>
                  </div>

                  <div className="flex items-center justify-between text-xs text-slate-500 px-1">
                    <span>Press Enter to lock immediately. Zero penalty for wrong guesses.</span>
                    <button
                      type="button"
                      onClick={skipAnswer}
                      className="inline-flex items-center gap-1 text-slate-400 hover:text-rose-300 font-mono font-bold transition-colors cursor-pointer"
                    >
                      <FastForward className="w-3.5 h-3.5" />
                      <span>Pass Round (0 pts)</span>
                    </button>
                  </div>
                </form>
              ) : (
                <div className="relative z-10 rounded-2xl bg-slate-950/90 border border-emerald-500/35 p-5 text-center space-y-1.5">
                  <div className="inline-flex items-center gap-2 text-emerald-300 font-mono font-black text-xs uppercase tracking-wider">
                    <CheckCircle2 className="w-4 h-4" />
                    <span>{triviaRoom.myPassed ? 'Round Passed' : 'Response Sealed'}</span>
                  </div>
                  {!triviaRoom.myPassed && (
                    <p className="text-base font-bold text-white">
                      &ldquo;{triviaRoom.mySubmittedAnswer}&rdquo;
                    </p>
                  )}
                  <p className="text-xs text-slate-400">
                    Waiting for remaining contenders to submit before verification debrief...
                  </p>
                </div>
              )}
            </div>
          )}

          {/* ROUND DEBRIEF & AUDIT STAGE */}
          {(roundState?.phase === 'ROUND_RESULT' || triviaRoom.status === 'FINISHED') &&
            roundResult && (
              <div className="rounded-3xl bg-[#0B101E] border border-slate-800/90 p-5 sm:p-7 space-y-5 shadow-2xl animate-fadeIn">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="px-2.5 py-1 rounded-lg bg-emerald-500/15 border border-emerald-400/35 text-[11px] font-mono font-black uppercase tracking-wider text-emerald-300">
                      Briefing #{roundResult.roundNumber} Debrief
                    </span>
                    <span className="text-[11px] font-mono text-slate-400">
                      {roundResult.categoryLabel} · {roundResult.themeClue}
                    </span>
                  </div>
                  {triviaRoom.status === 'IN_PROGRESS' && (
                    <span className="text-xs font-mono text-amber-300 font-bold">
                      {roundResult.roundNumber >= roundResult.totalRounds
                        ? 'Finalizing Standings...'
                        : `Next Briefing in ~${remainingSecDisplay}s`}
                    </span>
                  )}
                </div>

                {/* Verified Canonical Answer Banner */}
                <div className="rounded-2xl bg-gradient-to-br from-slate-950 via-violet-950/30 to-slate-950 border border-violet-500/35 p-5 space-y-2">
                  <p className="text-xs text-slate-400">{roundResult.prompt}</p>
                  <div className="flex flex-wrap items-baseline gap-2.5">
                    <span className="text-[10px] font-mono uppercase tracking-[0.18em] text-emerald-400 font-bold">
                      Verified Answer:
                    </span>
                    <span className="text-2xl sm:text-3xl font-black text-white">
                      {roundResult.canonicalAnswer}
                    </span>
                  </div>
                  <p className="text-xs sm:text-sm text-slate-300 leading-relaxed pt-1 border-t border-slate-800/80">
                    {roundResult.explanation}
                  </p>
                </div>

                {/* Contender Audit Table */}
                <div className="space-y-2">
                  <span className="text-[10px] font-mono uppercase tracking-[0.16em] text-slate-400 font-bold block px-1">
                    Contender Wager &amp; Response Audit
                  </span>
                  <div className="space-y-2">
                    {roundResult.submissions.map((sub) => {
                      const isMeSub = sub.userId === user.id;
                      return (
                        <div
                          key={sub.userId}
                          className={`rounded-2xl px-4 py-3 border flex flex-col sm:flex-row sm:items-center justify-between gap-2 ${
                            sub.isCorrect
                              ? 'bg-emerald-950/25 border-emerald-500/30'
                              : 'bg-slate-950/80 border-slate-800/90'
                          } ${isMeSub ? 'ring-1 ring-violet-400/50' : ''}`}
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            {sub.isCorrect ? (
                              <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
                            ) : (
                              <XCircle className="w-5 h-5 text-rose-400 shrink-0" />
                            )}
                            <div className="min-w-0">
                              <div className="flex items-center gap-2">
                                <span className="font-bold text-sm text-white truncate">
                                  {sub.username}
                                </span>
                                {sub.matchType === 'FUZZY' && (
                                  <span className="text-[9px] font-mono uppercase px-1.5 py-0.5 rounded bg-cyan-500/15 text-cyan-300 border border-cyan-500/30">
                                    Fuzzy Match
                                  </span>
                                )}
                                {sub.autoWagered && (
                                  <span className="text-[9px] font-mono uppercase px-1.5 py-0.5 rounded bg-slate-800 text-slate-400">
                                    Auto-Chip
                                  </span>
                                )}
                              </div>
                              <p className="text-xs text-slate-400 truncate">
                                {sub.timedOut
                                  ? 'Timed out (no response)'
                                  : sub.passed
                                  ? 'Passed round'
                                  : `“${sub.submittedAnswer}”`}
                              </p>
                            </div>
                          </div>

                          <div className="flex items-center gap-3 self-end sm:self-auto shrink-0 font-mono">
                            <span className="text-[11px] px-2 py-0.5 rounded-lg bg-slate-900 border border-slate-800 text-slate-300">
                              Stake: <strong>{sub.wager}</strong>
                            </span>
                            <span
                              className={`text-sm font-black w-12 text-right ${
                                sub.isCorrect ? 'text-emerald-400' : 'text-rose-400'
                              }`}
                            >
                              {sub.isCorrect ? `+${sub.pointsEarned}` : '+0'}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Copy Score Summary bar on FINISHED */}
                {triviaRoom.status === 'FINISHED' && (
                  <div className="pt-2 flex flex-wrap items-center justify-between gap-3 border-t border-slate-800">
                    <button
                      onClick={handleCopyScoreSummary}
                      className="px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs font-mono font-bold text-slate-200 flex items-center gap-2 cursor-pointer"
                    >
                      {copiedSummary ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-emerald-400" />
                          <span className="text-emerald-300">Executive Summary Copied!</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5 text-amber-400" />
                          <span>Copy 10-Round Score Grid</span>
                        </>
                      )}
                    </button>
                    <button
                      onClick={leaveRoom}
                      className="px-4 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-500 text-xs font-black text-white cursor-pointer"
                    >
                      Return to Hub
                    </button>
                  </div>
                )}
              </div>
            )}
        </div>

        {/* RIGHT TELEMETRY RAIL (4 cols) */}
        <aside className="lg:col-span-4 space-y-4">
          {/* Open Mic Voice Bar */}
          <OpenMicControlBar compact />

          {/* Live Standings Card */}
          <div className="rounded-3xl bg-[#0B101E] border border-slate-800/90 p-4 sm:p-5 space-y-3.5 shadow-xl">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Trophy className="w-4 h-4 text-amber-400" />
                <h3 className="text-xs font-mono font-black uppercase tracking-[0.16em] text-slate-200">
                  Live Standings
                </h3>
              </div>
              <span className="text-[10px] font-mono text-slate-500">Max {TRIVIA_MAX_SCORE} pts</span>
            </div>

            <div className="space-y-2">
              {sortedPlayers.map((p, idx) => {
                const isMe = p.userId === user.id;
                const isBot = p.userId.startsWith('guest-bot-');
                const statusBadge =
                  roundState?.phase === 'WAGERING'
                    ? p.hasWagered
                      ? { label: 'LOCKED', cls: 'bg-violet-500/20 text-violet-300 border-violet-500/35' }
                      : { label: 'STAKING...', cls: 'bg-slate-900 text-slate-500 border-slate-800' }
                    : roundState?.phase === 'ANSWERING'
                    ? p.hasAnswered
                      ? { label: 'SEALED', cls: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/35' }
                      : { label: 'TYPING...', cls: 'bg-slate-900 text-amber-300/80 border-slate-800' }
                    : null;

                return (
                  <div
                    key={p.userId}
                    className={`rounded-2xl p-3 border transition-all ${
                      isMe
                        ? 'bg-violet-950/25 border-violet-500/45'
                        : 'bg-slate-950/75 border-slate-800/85'
                    } ${p.isDisconnected ? 'opacity-50' : ''}`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span
                          className={`w-6 h-6 rounded-lg font-mono font-black text-xs flex items-center justify-center shrink-0 ${
                            idx === 0
                              ? 'bg-amber-400 text-slate-950'
                              : idx === 1
                              ? 'bg-slate-300 text-slate-950'
                              : idx === 2
                              ? 'bg-amber-700 text-white'
                              : 'bg-slate-900 text-slate-400'
                          }`}
                        >
                          {idx + 1}
                        </span>
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5">
                            {isBot && <Bot className="w-3 h-3 text-amber-400 shrink-0" />}
                            <span className="font-bold text-xs sm:text-sm text-white truncate">
                              {p.username}
                            </span>
                            {idx === 0 && p.score > 0 && (
                              <Crown className="w-3 h-3 text-amber-400 shrink-0" />
                            )}
                          </div>
                          <span className="text-[10px] font-mono text-slate-500">
                            {p.correctCount} correct · {p.availableWagers.length} chips left
                          </span>
                        </div>
                      </div>

                      <div className="text-right shrink-0 space-y-0.5">
                        <div className="font-mono font-black text-base text-white leading-none">
                          {p.score}
                          <span className="text-[10px] text-slate-500 font-bold ml-0.5">pts</span>
                        </div>
                        {statusBadge && (
                          <span
                            className={`inline-block text-[9px] font-mono font-bold uppercase px-1.5 py-0.5 rounded border ${statusBadge.cls}`}
                          >
                            {statusBadge.label}
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Score Progress Bar */}
                    <div className="mt-2 h-1 rounded-full bg-slate-900 overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-violet-500 to-amber-400 rounded-full transition-all duration-500"
                        style={{ width: `${Math.min(100, Math.round((p.score / TRIVIA_MAX_SCORE) * 100))}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Remaining Chips Quick Audit */}
          {me && (
            <div className="rounded-2xl bg-[#0B101E] border border-slate-800/90 p-4 space-y-2">
              <div className="flex items-center justify-between text-[10px] font-mono uppercase tracking-[0.14em] text-slate-400 font-bold">
                <span className="flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-violet-400" />
                  Your Chip Ledger
                </span>
                <span>{me.availableWagers.length} Unused</span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((chip) => {
                  const hist = me.chipHistory.find((h) => h.wager === chip);
                  const isLocked = triviaRoom.myWager === chip && !hist;
                  return (
                    <span
                      key={chip}
                      className={`w-7 h-7 rounded-lg font-mono text-xs font-black flex items-center justify-center border ${
                        isLocked
                          ? 'bg-amber-400 border-amber-300 text-slate-950'
                          : hist
                          ? hist.correct
                            ? 'bg-emerald-500/20 border-emerald-500/35 text-emerald-300 line-through'
                            : 'bg-rose-500/15 border-rose-500/30 text-rose-400 line-through'
                          : 'bg-slate-950 border-slate-800 text-slate-300'
                      }`}
                    >
                      {chip}
                    </span>
                  );
                })}
              </div>
            </div>
          )}
        </aside>
      </div>

      {/* Post-Match Academic Progression Modal */}
      {matchWinner && (
        <PostMatchModal
          winnerId={matchWinner.winnerId}
          standings={matchWinner.standings}
          deltas={matchWinner.deltas}
          mode={triviaRoom.mode}
          isDraw={matchWinner.isDraw}
          gameTitle="TriviaLab"
          isHost={isHost}
          onRematch={triviaRoom.mode === 'PRIVATE' && isHost ? resetRematch : undefined}
          onClose={leaveRoom}
        />
      )}
    </div>
  );
};
