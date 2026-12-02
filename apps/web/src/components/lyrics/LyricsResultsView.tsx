import { getLyricsResultHeadline } from '@wordchain/shared';
import {
  BookOpen,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Coins,
  Home,
  RotateCcw,
  Share2,
  Trophy,
  XCircle,
  Zap,
} from 'lucide-react';
import React, { useState } from 'react';

export interface LyricsReviewEntry {
  roundNumber: number;
  songTitle: string;
  artist: string;
  year: number;
  lyricLine1: string;
  lyricLine2: string;
  correctAnswer: string;
  pickedAnswer: string | null;
  isCorrect: boolean;
  pointsEarned: number;
}

interface LyricsResultsViewProps {
  modeLabel: string;
  totalScore: number;
  correctCount: number;
  totalQuestions: number;
  bestStreak: number;
  avgAnswerTimeSec: number;
  xpEarned: number;
  coinsEarned: number;
  rankPointsDelta?: number | null;
  dailyRank?: number | null;
  reviewEntries: LyricsReviewEntry[];
  onPlayAgain: () => void;
  onGoHome: () => void;
  playAgainLabel?: string;
}

export const LyricsResultsView: React.FC<LyricsResultsViewProps> = ({
  modeLabel,
  totalScore,
  correctCount,
  totalQuestions,
  bestStreak,
  avgAnswerTimeSec,
  xpEarned,
  coinsEarned,
  rankPointsDelta,
  dailyRank,
  reviewEntries,
  onPlayAgain,
  onGoHome,
  playAgainLabel = 'PLAY AGAIN',
}) => {
  const [reviewOpen, setReviewOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  const accuracyPct = totalQuestions > 0 ? Math.round((correctCount / totalQuestions) * 100) : 0;
  const headline = getLyricsResultHeadline(accuracyPct, totalScore);

  const handleShare = () => {
    const tiles = reviewEntries.map((r) => (r.isCorrect ? '🟩' : '🟥')).join('');
    const text = `🎵 DJB Arcade · Guess The Lyrics (${modeLabel})\nScore: ${totalScore.toLocaleString()} | ${correctCount}/${totalQuestions} (${accuracyPct}%) | Best Streak: 🔥${bestStreak}\n${tiles}`;
    navigator.clipboard?.writeText(text).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="w-full max-w-md mx-auto rounded-[30px] bg-[#0B0816] border border-violet-500/25 shadow-[0_24px_90px_rgba(10,6,24,0.9)] p-6 sm:p-7 space-y-5 animate-fadeIn">
      {/* Header Trophy & Score (Reference Image 3) */}
      <div className="text-center space-y-1.5 pt-1">
        <div className="w-12 h-12 mx-auto rounded-2xl bg-amber-400/12 border border-amber-400/30 flex items-center justify-center text-amber-400">
          <Trophy className="w-6 h-6" />
        </div>
        <h2 className="text-2xl sm:text-3xl font-display font-black tracking-wide text-amber-400">
          {headline}
        </h2>
        <p className="text-xs text-slate-400">
          You completed the {modeLabel.toLowerCase()} round.
          {dailyRank ? ` Daily Rank #${dailyRank}!` : ''}
        </p>

        <div className="pt-2">
          <div className="text-4xl sm:text-5xl font-display font-black text-white tracking-tight">
            {totalScore.toLocaleString()}
          </div>
          <span className="text-[11px] font-mono uppercase tracking-[0.2em] text-slate-400">
            TOTAL SCORE
          </span>
        </div>
      </div>

      {/* 2x2 Stat Grid (Reference Image 3) */}
      <div className="grid grid-cols-2 gap-3">
        <div className="rounded-2xl bg-[#16102B] border border-white/[0.06] py-4 px-3 text-center">
          <div className="text-2xl font-display font-black text-emerald-400">
            {correctCount}/{totalQuestions}
          </div>
          <span className="text-xs text-slate-400 mt-0.5 block">Correct Answers</span>
        </div>

        <div className="rounded-2xl bg-[#16102B] border border-white/[0.06] py-4 px-3 text-center">
          <div className="text-2xl font-display font-black text-violet-300">
            {accuracyPct}%
          </div>
          <span className="text-xs text-slate-400 mt-0.5 block">Accuracy</span>
        </div>

        <div className="rounded-2xl bg-[#16102B] border border-white/[0.06] py-4 px-3 text-center">
          <div className="text-2xl font-display font-black text-orange-400">
            {bestStreak}
          </div>
          <span className="text-xs text-slate-400 mt-0.5 block">Best Streak</span>
        </div>

        <div className="rounded-2xl bg-[#16102B] border border-white/[0.06] py-4 px-3 text-center">
          <div className="text-2xl font-display font-black text-cyan-400">
            {avgAnswerTimeSec.toFixed(1)}s
          </div>
          <span className="text-xs text-slate-400 mt-0.5 block">Avg. Answer Time</span>
        </div>
      </div>

      {/* Rewards Earned Card (Reference Image 3) */}
      <div className="rounded-2xl bg-[#16102B] border border-white/[0.06] p-4 space-y-3">
        <h3 className="text-sm font-bold text-white">Rewards Earned</h3>
        <div className="space-y-2.5 text-sm">
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-2.5 text-slate-300">
              <Zap className="w-4 h-4 text-violet-400" />
              Experience
            </span>
            <span className="font-mono font-bold text-violet-300">+{xpEarned} XP</span>
          </div>

          <div className="flex items-center justify-between">
            <span className="flex items-center gap-2.5 text-slate-300">
              <Coins className="w-4 h-4 text-amber-400" />
              Coins
            </span>
            <span className="font-mono font-bold text-amber-400">+{coinsEarned}</span>
          </div>

          {rankPointsDelta !== undefined && rankPointsDelta !== null && (
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-2.5 text-slate-300">
                <Trophy className="w-4 h-4 text-amber-400" />
                Rank Points
              </span>
              <span
                className={`font-mono font-bold ${
                  rankPointsDelta >= 0 ? 'text-emerald-400' : 'text-rose-400'
                }`}
              >
                {rankPointsDelta >= 0 ? `+${rankPointsDelta}` : rankPointsDelta} RP
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Review Answers Expandable Drawer (Reference Image 3) */}
      {reviewEntries.length > 0 && (
        <div className="rounded-2xl bg-[#120D24] border border-white/[0.08] overflow-hidden">
          <button
            type="button"
            onClick={() => setReviewOpen((o) => !o)}
            className="w-full px-4 py-3.5 flex items-center justify-between text-sm font-bold text-white hover:bg-white/[0.03] transition-colors cursor-pointer"
          >
            <span className="flex items-center gap-2.5">
              <BookOpen className="w-4 h-4 text-slate-300" />
              <span>Review Answers ({reviewEntries.length})</span>
            </span>
            {reviewOpen ? (
              <ChevronDown className="w-4 h-4 text-slate-400" />
            ) : (
              <ChevronRight className="w-4 h-4 text-slate-400" />
            )}
          </button>

          {reviewOpen && (
            <div className="px-3.5 pb-3.5 space-y-2 max-h-64 overflow-y-auto border-t border-white/[0.06] pt-3">
              {reviewEntries.map((r) => (
                <div
                  key={r.roundNumber}
                  className="rounded-xl bg-[#0B0816] border border-white/[0.06] p-3 text-xs space-y-1"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-white truncate">
                      #{r.roundNumber} {r.songTitle}{' '}
                      <span className="font-normal text-violet-300">— {r.artist}</span>
                    </span>
                    {r.isCorrect ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                    ) : (
                      <XCircle className="w-4 h-4 text-rose-400 shrink-0" />
                    )}
                  </div>
                  <p className="text-slate-400 leading-snug">
                    {r.lyricLine2.replace('____', `【${r.correctAnswer}】`)}
                  </p>
                  {!r.isCorrect && (
                    <p className="text-[11px] text-rose-300">
                      Your pick: {r.pickedAnswer || 'Timed out'}
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Primary Action Buttons (Reference Image 3) */}
      <div className="space-y-2.5 pt-1">
        <button
          type="button"
          onClick={onPlayAgain}
          className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-500 hover:to-purple-500 text-white font-black text-sm tracking-wide flex items-center justify-center gap-2 shadow-[0_10px_30px_rgba(124,58,237,0.4)] transition-all cursor-pointer"
        >
          <RotateCcw className="w-4 h-4" />
          <span>{playAgainLabel}</span>
        </button>

        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={handleShare}
            className="py-3 rounded-2xl bg-[#16102B] hover:bg-[#1E163B] border border-white/[0.08] text-xs font-bold text-slate-200 flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            {copied ? (
              <>
                <Check className="w-4 h-4 text-emerald-400" />
                <span>Copied!</span>
              </>
            ) : (
              <>
                <Share2 className="w-4 h-4 text-violet-300" />
                <span>Share</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={onGoHome}
            className="py-3 rounded-2xl bg-[#16102B] hover:bg-[#1E163B] border border-white/[0.08] text-xs font-bold text-slate-200 flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            <Home className="w-4 h-4 text-slate-300" />
            <span>Home</span>
          </button>
        </div>
      </div>
    </div>
  );
};
