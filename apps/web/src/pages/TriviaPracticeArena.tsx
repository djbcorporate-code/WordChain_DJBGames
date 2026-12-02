import {
  drawTriviaDeck,
  evaluateTriviaAnswer,
  getTriviaCategoryLabel,
  TRIVIA_ALL_WAGERS,
  TRIVIA_CATEGORIES,
  TRIVIA_MAX_SCORE,
  TRIVIA_QUESTION_BANK,
  TRIVIA_TOTAL_ROUNDS,
  TriviaCategoryId,
  TriviaChipUsage,
  TriviaDifficultyFilter,
  TriviaMatchType,
  TriviaQuestion,
} from '@wordchain/shared';
import {
  ArrowLeft,
  ArrowRight,
  Bot,
  Brain,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  FastForward,
  Play,
  RotateCcw,
  Send,
  Sparkles,
  Trophy,
  User,
  XCircle,
} from 'lucide-react';
import React, { useEffect, useRef, useState } from 'react';
import { StakeMatrixPanel } from '../components/trivia/StakeMatrixPanel.js';
import { soundManager } from '../utils/sound.js';

interface TriviaPracticeArenaProps {
  initialCategory?: TriviaCategoryId;
  onExit: () => void;
}

type PracticeStage = 'SETUP' | 'WAGERING' | 'ANSWERING' | 'DEBRIEF' | 'SUMMARY';
type OpponentMode = 'SOLO' | 'VS_BOTS';

interface BotPracticeState {
  id: string;
  name: string;
  accuracy: number;
  score: number;
  correctCount: number;
  availableWagers: number[];
  lastWager?: number;
  lastCorrect?: boolean;
  lastAnswer?: string;
}

interface PracticeRoundLog {
  roundNumber: number;
  question: TriviaQuestion;
  wager: number;
  submittedAnswer: string;
  passed: boolean;
  timedOut: boolean;
  isCorrect: boolean;
  matchType: TriviaMatchType;
  pointsEarned: number;
}

const PRACTICE_ANSWER_SEC = 25;

export const TriviaPracticeArena: React.FC<TriviaPracticeArenaProps> = ({
  initialCategory = 'MIXED',
  onExit,
}) => {
  const [stage, setStage] = useState<PracticeStage>('SETUP');
  const [category, setCategory] = useState<TriviaCategoryId>(initialCategory);
  const [difficulty, setDifficulty] = useState<TriviaDifficultyFilter>('ALL');
  const [opponentMode, setOpponentMode] = useState<OpponentMode>('VS_BOTS');

  const [deck, setDeck] = useState<TriviaQuestion[]>([]);
  const [usedIds, setUsedIds] = useState<string[]>([]);
  const [roundIdx, setRoundIdx] = useState(0);
  const [availableWagers, setAvailableWagers] = useState<number[]>([...TRIVIA_ALL_WAGERS]);
  const [chipHistory, setChipHistory] = useState<TriviaChipUsage[]>([]);
  const [currentWager, setCurrentWager] = useState<number | undefined>(undefined);
  const [score, setScore] = useState(0);
  const [answerInput, setAnswerInput] = useState('');
  const [timeLeftSec, setTimeLeftSec] = useState(PRACTICE_ANSWER_SEC);
  const [roundLogs, setRoundLogs] = useState<PracticeRoundLog[]>([]);
  const [bots, setBots] = useState<BotPracticeState[]>([]);
  const [copiedSummary, setCopiedSummary] = useState(false);

  const inputRef = useRef<HTMLInputElement>(null);
  const currentQuestion = deck[roundIdx];
  const latestLog = roundLogs[roundLogs.length - 1];

  // Sync initialCategory if navigated from dashboard domain card
  useEffect(() => {
    setCategory(initialCategory);
  }, [initialCategory]);

  // Countdown timer during ANSWERING
  useEffect(() => {
    if (stage !== 'ANSWERING') return;
    const id = window.setInterval(() => {
      setTimeLeftSec((prev) => {
        if (prev <= 1) {
          window.clearInterval(id);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [stage, roundIdx]);

  // Auto-resolve on timeout
  useEffect(() => {
    if (stage === 'ANSWERING' && timeLeftSec === 0) {
      finalizeRound('', false, true);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stage, timeLeftSec]);

  useEffect(() => {
    if (stage === 'ANSWERING') {
      window.setTimeout(() => inputRef.current?.focus(), 60);
    }
  }, [stage, roundIdx]);

  const startPracticeSession = () => {
    const newDeck = drawTriviaDeck({
      category,
      difficulty,
      count: TRIVIA_TOTAL_ROUNDS,
      excludeIds: usedIds,
    });
    setDeck(newDeck);
    setUsedIds((prev) => [...prev, ...newDeck.map((q) => q.id)]);
    setRoundIdx(0);
    setAvailableWagers([...TRIVIA_ALL_WAGERS]);
    setChipHistory([]);
    setCurrentWager(undefined);
    setScore(0);
    setAnswerInput('');
    setRoundLogs([]);
    setBots(
      opponentMode === 'VS_BOTS'
        ? [
            {
              id: 'bot-alpha',
              name: 'Scholar_Ada',
              accuracy: 0.72,
              score: 0,
              correctCount: 0,
              availableWagers: [...TRIVIA_ALL_WAGERS],
            },
            {
              id: 'bot-beta',
              name: 'Scholar_Newton',
              accuracy: 0.58,
              score: 0,
              correctCount: 0,
              availableWagers: [...TRIVIA_ALL_WAGERS],
            },
          ]
        : []
    );
    setStage('WAGERING');
    soundManager.playBriefingReveal();
  };

  const handleSelectWager = (wager: number) => {
    if (stage !== 'WAGERING' || !availableWagers.includes(wager)) return;
    soundManager.playChipLock();
    setAvailableWagers((prev) => prev.filter((w) => w !== wager));
    setCurrentWager(wager);
    setAnswerInput('');
    setTimeLeftSec(PRACTICE_ANSWER_SEC);
    setStage('ANSWERING');
  };

  const finalizeRound = (rawAnswer: string, passed: boolean, timedOut: boolean) => {
    if (stage !== 'ANSWERING' || !currentQuestion || currentWager === undefined) return;

    const evalRes =
      passed || timedOut
        ? { isCorrect: false, matchType: 'NONE' as TriviaMatchType }
        : evaluateTriviaAnswer(rawAnswer, currentQuestion);

    const earned = evalRes.isCorrect ? currentWager : 0;
    if (evalRes.isCorrect) {
      soundManager.playTriviaCorrect();
    } else {
      soundManager.playTriviaWrong();
    }

    setScore((prev) => prev + earned);
    setChipHistory((prev) => [
      ...prev,
      {
        roundNumber: roundIdx + 1,
        wager: currentWager,
        correct: evalRes.isCorrect,
        pointsEarned: earned,
      },
    ]);

    setRoundLogs((prev) => [
      ...prev,
      {
        roundNumber: roundIdx + 1,
        question: currentQuestion,
        wager: currentWager,
        submittedAnswer: rawAnswer.trim(),
        passed,
        timedOut,
        isCorrect: evalRes.isCorrect,
        matchType: evalRes.matchType,
        pointsEarned: earned,
      },
    ]);

    // Simulate AI Scholars for this round
    if (opponentMode === 'VS_BOTS') {
      setBots((prevBots) =>
        prevBots.map((bot) => {
          const sortedChips = [...bot.availableWagers].sort((a, b) => a - b);
          const bias =
            currentQuestion.difficulty === 'EASY'
              ? 0.75
              : currentQuestion.difficulty === 'MEDIUM'
              ? 0.5
              : 0.25;
          const idx = Math.min(
            sortedChips.length - 1,
            Math.max(0, Math.floor((bias + (Math.random() - 0.5) * 0.45) * sortedChips.length))
          );
          const wager = sortedChips[idx] ?? 1;
          const diffAdj =
            currentQuestion.difficulty === 'EASY'
              ? 0.14
              : currentQuestion.difficulty === 'HARD'
              ? -0.16
              : 0;
          const hit = Math.random() < Math.min(0.92, Math.max(0.2, bot.accuracy + diffAdj));
          return {
            ...bot,
            availableWagers: bot.availableWagers.filter((w) => w !== wager),
            score: bot.score + (hit ? wager : 0),
            correctCount: bot.correctCount + (hit ? 1 : 0),
            lastWager: wager,
            lastCorrect: hit,
            lastAnswer: hit ? currentQuestion.canonicalAnswer : 'Passed / Miss',
          };
        })
      );
    }

    setStage('DEBRIEF');
  };

  const handleSubmitForm = (e: React.FormEvent) => {
    e.preventDefault();
    if (!answerInput.trim()) return;
    finalizeRound(answerInput, false, false);
  };

  const handleNextRound = () => {
    if (roundIdx + 1 >= deck.length) {
      soundManager.playVictory();
      setStage('SUMMARY');
    } else {
      setRoundIdx((r) => r + 1);
      setCurrentWager(undefined);
      setAnswerInput('');
      setStage('WAGERING');
      soundManager.playBriefingReveal();
    }
  };

  const handleCopySummary = () => {
    const tiles = chipHistory.map((c) => `${c.correct ? '🟩' : '🟥'}${c.wager}`).join(' ');
    const text = `CEO Labs · TriviaLab Practice (${getTriviaCategoryLabel(category)})\nScore: ${score}/${TRIVIA_MAX_SCORE} (${
      roundLogs.filter((l) => l.isCorrect).length
    }/${TRIVIA_TOTAL_ROUNDS} correct)\n${tiles}`;
    navigator.clipboard?.writeText(text).catch(() => {});
    setCopiedSummary(true);
    setTimeout(() => setCopiedSummary(false), 2000);
  };

  const allStandings = [
    {
      id: 'you',
      name: 'You',
      score,
      correctCount: roundLogs.filter((l) => l.isCorrect).length,
      isYou: true,
    },
    ...bots.map((b) => ({
      id: b.id,
      name: b.name,
      score: b.score,
      correctCount: b.correctCount,
      isYou: false,
    })),
  ].sort((a, b) => b.score - a.score || b.correctCount - a.correctCount);

  return (
    <div className="min-h-screen flex flex-col bg-transparent text-slate-100">
      {/* Top Bar */}
      <header className="sticky top-0 z-30 border-b border-white/[0.08] bg-[#05070E]/90 backdrop-blur-xl">
        <div className="max-w-5xl mx-auto px-4 h-14 sm:h-16 flex items-center justify-between gap-3">
          <button
            onClick={onExit}
            className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 text-xs font-bold text-slate-300 hover:text-white transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to TriviaLab Hub</span>
          </button>

          <div className="flex items-center gap-2 font-mono text-xs">
            <Brain className="w-4 h-4 text-violet-400" />
            <span className="font-black text-white">PRACTICE LAB</span>
            {stage !== 'SETUP' && (
              <>
                <span className="text-slate-600">·</span>
                <span className="text-amber-300 font-bold">
                  {score}/{TRIVIA_MAX_SCORE} PTS
                </span>
              </>
            )}
          </div>
        </div>
      </header>

      <div className="flex-1 max-w-5xl w-full mx-auto px-4 py-6 sm:py-8">
        {/* SETUP STAGE */}
        {stage === 'SETUP' && (
          <div className="max-w-2xl mx-auto rounded-3xl bg-[#0B101E] border border-slate-800/90 p-6 sm:p-8 space-y-6 shadow-2xl animate-fadeIn">
            <div className="space-y-2">
              <span className="text-[10px] font-mono font-black uppercase tracking-[0.2em] text-amber-400">
                CEO Labs · Solo &amp; AI Training Simulator
              </span>
              <h1 className="text-2xl sm:text-3xl font-black text-white">
                Configure Your 10-Round Briefing
              </h1>
              <p className="text-xs sm:text-sm text-slate-400">
                Test your 1–10 wagering discipline offline with instant explanations and zero rank risk.
              </p>
            </div>

            <div className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-[11px] font-mono uppercase tracking-[0.14em] text-slate-400 font-bold block">
                  Knowledge Domain
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as TriviaCategoryId)}
                  className="w-full rounded-xl bg-slate-950 border border-slate-800 focus:border-violet-400 px-3.5 py-3 text-sm font-bold text-slate-100 outline-none"
                >
                  <option value="MIXED">
                    Pinoy Executive Mix (All {TRIVIA_CATEGORIES.length} Domains · {TRIVIA_QUESTION_BANK.length} Briefings)
                  </option>
                  {TRIVIA_CATEGORIES.map((c) => (
                    <option key={c.id} value={c.id}>
                      [{c.shortCode}] {c.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-[11px] font-mono uppercase tracking-[0.14em] text-slate-400 font-bold block">
                    Difficulty Profile
                  </label>
                  <select
                    value={difficulty}
                    onChange={(e) => setDifficulty(e.target.value as TriviaDifficultyFilter)}
                    className="w-full rounded-xl bg-slate-950 border border-slate-800 focus:border-amber-400 px-3.5 py-3 text-xs font-bold text-slate-100 outline-none"
                  >
                    <option value="ALL">Balanced (3 Easy · 4 Med · 3 Hard)</option>
                    <option value="EASY">Foundations (Easy)</option>
                    <option value="MEDIUM">Executive (Medium)</option>
                    <option value="HARD">Grandmaster (Hard)</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[11px] font-mono uppercase tracking-[0.14em] text-slate-400 font-bold block">
                    Simulation Mode
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setOpponentMode('VS_BOTS')}
                      className={`py-2.5 px-3 rounded-xl border text-xs font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                        opponentMode === 'VS_BOTS'
                          ? 'bg-violet-500/20 border-violet-400 text-violet-200'
                          : 'bg-slate-950 border-slate-800 text-slate-400'
                      }`}
                    >
                      <Bot className="w-3.5 h-3.5" />
                      <span>vs 2 Bots</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setOpponentMode('SOLO')}
                      className={`py-2.5 px-3 rounded-xl border text-xs font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                        opponentMode === 'SOLO'
                          ? 'bg-amber-500/20 border-amber-400 text-amber-200'
                          : 'bg-slate-950 border-slate-800 text-slate-400'
                      }`}
                    >
                      <User className="w-3.5 h-3.5" />
                      <span>Pure Solo</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>

            <button
              onClick={startPracticeSession}
              className="w-full py-4 rounded-2xl bg-gradient-to-r from-violet-500 via-purple-500 to-amber-500 hover:from-violet-400 hover:to-amber-400 text-slate-950 font-black text-sm flex items-center justify-center gap-2 shadow-lg transition-all cursor-pointer"
            >
              <Play className="w-4 h-4 fill-current" />
              <span>Start 10-Round Practice</span>
            </button>
          </div>
        )}

        {/* ACTIVE PRACTICE STAGES */}
        {(stage === 'WAGERING' || stage === 'ANSWERING' || stage === 'DEBRIEF') && currentQuestion && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            <div className="lg:col-span-8 space-y-5">
              {/* WAGERING */}
              {stage === 'WAGERING' && (
                <div className="rounded-3xl bg-[#0B101E] border border-slate-800/90 p-5 sm:p-7 space-y-6 shadow-2xl animate-fadeIn">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="px-2.5 py-1 rounded-lg bg-violet-500/20 border border-violet-400/35 text-[11px] font-mono font-black uppercase text-violet-200">
                      Briefing {roundIdx + 1}/{deck.length} · Select Stake
                    </span>
                    <div className="flex items-center gap-2 text-[11px] font-mono">
                      <span className="px-2.5 py-1 rounded-lg bg-slate-900 border border-slate-800 text-amber-300 font-bold uppercase">
                        {getTriviaCategoryLabel(currentQuestion.category)}
                      </span>
                      <span className="px-2 py-1 rounded-lg bg-slate-900 border border-slate-800 text-slate-400 uppercase">
                        {currentQuestion.difficulty}
                      </span>
                    </div>
                  </div>

                  <div className="rounded-2xl bg-slate-950/90 border border-slate-800 p-6 sm:p-8 text-center space-y-2">
                    <span className="text-[10px] font-mono uppercase tracking-[0.2em] text-slate-500 font-bold">
                      Theme Clue
                    </span>
                    <h2 className="text-2xl sm:text-4xl font-black text-white">
                      {currentQuestion.themeClue}
                    </h2>
                    <p className="text-xs text-slate-400">
                      Pick a point chip below to reveal the question prompt.
                    </p>
                  </div>

                  <StakeMatrixPanel
                    availableWagers={availableWagers}
                    chipHistory={chipHistory}
                    currentScore={score}
                    onSelectWager={handleSelectWager}
                  />
                </div>
              )}

              {/* ANSWERING */}
              {stage === 'ANSWERING' && (
                <div className="rounded-3xl bg-[#0B101E] border border-slate-800/90 p-5 sm:p-7 space-y-6 shadow-2xl animate-fadeIn">
                  <div className="flex items-center justify-between gap-2">
                    <span className="px-2.5 py-1 rounded-lg bg-cyan-500/15 border border-cyan-400/35 text-[11px] font-mono font-black uppercase text-cyan-200">
                      {getTriviaCategoryLabel(currentQuestion.category)} · {currentQuestion.themeClue}
                    </span>

                    <div className="flex items-center gap-2">
                      <span className="px-3 py-1.5 rounded-xl bg-amber-500/15 border border-amber-400/40 font-mono font-black text-xs text-amber-300">
                        STAKED +{currentWager}
                      </span>
                      <span
                        className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl font-mono font-black text-sm border ${
                          timeLeftSec <= 5
                            ? 'bg-rose-500/20 border-rose-500/50 text-rose-300 animate-urgent'
                            : 'bg-slate-950 border-slate-800 text-white'
                        }`}
                      >
                        <Clock className="w-4 h-4 text-cyan-400" />
                        {timeLeftSec}s
                      </span>
                    </div>
                  </div>

                  <div className="rounded-2xl bg-slate-950/90 border border-slate-800 p-6 sm:p-8">
                    <p className="text-xl sm:text-2xl font-bold text-white leading-snug">
                      {currentQuestion.prompt}
                    </p>
                  </div>

                  <form onSubmit={handleSubmitForm} className="space-y-3">
                    <div className="flex flex-col sm:flex-row gap-2.5">
                      <input
                        ref={inputRef}
                        type="text"
                        value={answerInput}
                        onChange={(e) => setAnswerInput(e.target.value)}
                        maxLength={120}
                        placeholder="Type your answer..."
                        className="flex-1 px-4 py-3.5 rounded-2xl bg-slate-950 border border-slate-700 focus:border-violet-400 outline-none text-base font-semibold text-white placeholder:text-slate-500"
                      />
                      <button
                        type="submit"
                        disabled={!answerInput.trim()}
                        className="px-6 py-3.5 rounded-2xl bg-gradient-to-r from-violet-500 to-amber-500 disabled:opacity-40 text-slate-950 font-black text-sm flex items-center justify-center gap-2 cursor-pointer"
                      >
                        <Send className="w-4 h-4" />
                        <span>Submit</span>
                      </button>
                    </div>
                    <div className="flex justify-end">
                      <button
                        type="button"
                        onClick={() => finalizeRound('', true, false)}
                        className="inline-flex items-center gap-1 text-xs font-mono font-bold text-slate-400 hover:text-rose-300 cursor-pointer"
                      >
                        <FastForward className="w-3.5 h-3.5" />
                        <span>I don&apos;t know (Pass · 0 pts)</span>
                      </button>
                    </div>
                  </form>
                </div>
              )}

              {/* DEBRIEF */}
              {stage === 'DEBRIEF' && latestLog && (
                <div className="rounded-3xl bg-[#0B101E] border border-slate-800/90 p-5 sm:p-7 space-y-5 shadow-2xl animate-fadeIn">
                  <div
                    className={`rounded-2xl p-5 border flex items-center justify-between gap-3 ${
                      latestLog.isCorrect
                        ? 'bg-emerald-950/35 border-emerald-500/40'
                        : 'bg-rose-950/30 border-rose-500/35'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      {latestLog.isCorrect ? (
                        <CheckCircle2 className="w-7 h-7 text-emerald-400 shrink-0" />
                      ) : (
                        <XCircle className="w-7 h-7 text-rose-400 shrink-0" />
                      )}
                      <div>
                        <div className="font-black text-lg text-white">
                          {latestLog.isCorrect
                            ? `Verified! +${latestLog.pointsEarned} pts`
                            : latestLog.timedOut
                            ? 'Clock Expired · +0 pts'
                            : latestLog.passed
                            ? 'Passed · +0 pts'
                            : 'Incorrect · +0 pts'}
                        </div>
                        <p className="text-xs text-slate-300">
                          {latestLog.submittedAnswer
                            ? `Your response: “${latestLog.submittedAnswer}”`
                            : 'No response submitted'}
                          {latestLog.matchType === 'FUZZY' && ' (Accepted via fuzzy match)'}
                        </p>
                      </div>
                    </div>

                    <span className="font-mono font-black text-sm px-3 py-1 rounded-xl bg-slate-950/80 border border-slate-800 text-amber-300">
                      Stake {latestLog.wager}
                    </span>
                  </div>

                  <div className="rounded-2xl bg-slate-950/90 border border-slate-800 p-5 space-y-2">
                    <p className="text-xs text-slate-400">{latestLog.question.prompt}</p>
                    <div className="text-2xl font-black text-white">
                      {latestLog.question.canonicalAnswer}
                    </div>
                    <p className="text-xs sm:text-sm text-slate-300 leading-relaxed pt-2 border-t border-slate-800">
                      {latestLog.question.explanation}
                    </p>
                  </div>

                  {opponentMode === 'VS_BOTS' && bots.length > 0 && (
                    <div className="grid grid-cols-2 gap-2.5">
                      {bots.map((b) => (
                        <div
                          key={b.id}
                          className="rounded-xl bg-slate-950/80 border border-slate-800 px-3.5 py-2.5 flex items-center justify-between text-xs"
                        >
                          <span className="font-bold text-slate-200 flex items-center gap-1.5">
                            <Bot className="w-3.5 h-3.5 text-amber-400" />
                            {b.name}
                          </span>
                          <span
                            className={`font-mono font-black ${
                              b.lastCorrect ? 'text-emerald-400' : 'text-rose-400'
                            }`}
                          >
                            {b.lastCorrect ? `+${b.lastWager}` : `+0 (${b.lastWager})`}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}

                  <button
                    onClick={handleNextRound}
                    className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-violet-500 to-amber-500 hover:from-violet-400 hover:to-amber-400 text-slate-950 font-black text-sm flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <span>
                      {roundIdx + 1 >= deck.length
                        ? 'View Final Executive Summary'
                        : `Proceed to Briefing #${roundIdx + 2}`}
                    </span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>

            {/* Right Score Rail */}
            <aside className="lg:col-span-4 space-y-4">
              <div className="rounded-3xl bg-[#0B101E] border border-slate-800/90 p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-mono font-black uppercase tracking-[0.14em] text-slate-200 flex items-center gap-1.5">
                    <Trophy className="w-4 h-4 text-amber-400" />
                    Scoreboard
                  </span>
                  <span className="text-[10px] font-mono text-slate-500">
                    Q{roundIdx + 1}/{deck.length}
                  </span>
                </div>

                <div className="space-y-2">
                  {allStandings.map((entry, i) => (
                    <div
                      key={entry.id}
                      className={`rounded-xl px-3.5 py-2.5 border flex items-center justify-between ${
                        entry.isYou
                          ? 'bg-violet-950/30 border-violet-500/45'
                          : 'bg-slate-950/80 border-slate-800'
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-black text-xs text-slate-400">#{i + 1}</span>
                        <span className="font-bold text-sm text-white">{entry.name}</span>
                      </div>
                      <span className="font-mono font-black text-base text-amber-300">
                        {entry.score}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-2xl bg-[#0B101E] border border-slate-800/90 p-4 space-y-2">
                <span className="text-[10px] font-mono uppercase tracking-[0.14em] text-slate-400 font-bold flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-violet-400" />
                  10-Round Ledger
                </span>
                <div className="grid grid-cols-5 gap-1.5">
                  {Array.from({ length: TRIVIA_TOTAL_ROUNDS }, (_, i) => {
                    const log = roundLogs[i];
                    return (
                      <div
                        key={i}
                        className={`h-8 rounded-lg font-mono text-xs font-black flex items-center justify-center border ${
                          log
                            ? log.isCorrect
                              ? 'bg-emerald-500/20 border-emerald-500/40 text-emerald-300'
                              : 'bg-rose-500/15 border-rose-500/35 text-rose-300'
                            : i === roundIdx
                            ? 'bg-violet-500/25 border-violet-400 text-white'
                            : 'bg-slate-950 border-slate-800 text-slate-600'
                        }`}
                      >
                        {log ? log.wager : i + 1}
                      </div>
                    );
                  })}
                </div>
              </div>
            </aside>
          </div>
        )}

        {/* FINAL SUMMARY STAGE */}
        {stage === 'SUMMARY' && (
          <div className="max-w-3xl mx-auto rounded-3xl bg-[#0B101E] border border-slate-800/90 p-6 sm:p-8 space-y-6 shadow-2xl animate-fadeIn">
            <div className="text-center space-y-2">
              <div className="w-16 h-16 mx-auto rounded-2xl bg-gradient-to-tr from-violet-500 to-amber-400 flex items-center justify-center text-slate-950 shadow-glow">
                <Trophy className="w-8 h-8" />
              </div>
              <span className="text-[11px] font-mono font-bold uppercase tracking-[0.2em] text-amber-400 block">
                Practice Briefing Complete
              </span>
              <h2 className="text-3xl sm:text-4xl font-black text-white">
                {score} <span className="text-slate-500 text-2xl">/ {TRIVIA_MAX_SCORE} PTS</span>
              </h2>
              <p className="text-xs sm:text-sm text-slate-400">
                {roundLogs.filter((l) => l.isCorrect).length} of {TRIVIA_TOTAL_ROUNDS} briefings verified in{' '}
                <strong className="text-slate-200">{getTriviaCategoryLabel(category)}</strong>.
              </p>
            </div>

            {opponentMode === 'VS_BOTS' && (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {allStandings.map((entry, idx) => (
                  <div
                    key={entry.id}
                    className={`rounded-2xl p-4 border text-center ${
                      entry.isYou
                        ? 'bg-violet-950/30 border-violet-400/50'
                        : 'bg-slate-950/80 border-slate-800'
                    }`}
                  >
                    <span className="text-[10px] font-mono uppercase text-slate-400 font-bold">
                      Place #{idx + 1}
                    </span>
                    <div className="font-black text-base text-white mt-0.5">{entry.name}</div>
                    <div className="font-mono font-black text-2xl text-amber-300 mt-1">
                      {entry.score}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* 10-Round Audit List */}
            <div className="space-y-2 max-h-80 overflow-y-auto pr-1">
              {roundLogs.map((log) => (
                <div
                  key={log.roundNumber}
                  className="rounded-xl bg-slate-950/80 border border-slate-800/90 px-4 py-2.5 flex items-center justify-between gap-3 text-xs"
                >
                  <div className="min-w-0">
                    <span className="font-mono text-slate-500 mr-2">R{log.roundNumber}</span>
                    <span className="font-bold text-white">{log.question.canonicalAnswer}</span>
                    <span className="text-slate-500 ml-2">({log.question.themeClue})</span>
                  </div>
                  <span
                    className={`font-mono font-black shrink-0 ${
                      log.isCorrect ? 'text-emerald-400' : 'text-rose-400'
                    }`}
                  >
                    {log.isCorrect ? `+${log.pointsEarned}` : `0 (${log.wager})`}
                  </span>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                onClick={startPracticeSession}
                className="flex-1 py-3.5 rounded-2xl bg-gradient-to-r from-violet-500 to-amber-500 text-slate-950 font-black text-sm flex items-center justify-center gap-2 cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Play Fresh 10 Briefings</span>
              </button>
              <button
                onClick={handleCopySummary}
                className="px-4 py-3.5 rounded-2xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs font-mono font-bold text-slate-200 flex items-center gap-2 cursor-pointer"
              >
                {copiedSummary ? (
                  <>
                    <Check className="w-4 h-4 text-emerald-400" />
                    <span>Copied!</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4 text-amber-400" />
                    <span>Share Grid</span>
                  </>
                )}
              </button>
              <button
                onClick={() => setStage('SETUP')}
                className="px-4 py-3.5 rounded-2xl bg-slate-900 hover:bg-slate-800 border border-slate-800 text-xs font-bold text-slate-300 cursor-pointer"
              >
                Change Domain
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
