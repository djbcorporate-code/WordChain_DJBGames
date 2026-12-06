import {
  DEFAULT_TRIVIA_SETTINGS,
  TRIVIA_ANSWER_PRESETS,
  TRIVIA_CATEGORIES,
  TRIVIA_QUESTION_BANK,
  TRIVIA_WAGER_PRESETS,
  TriviaCategoryId,
  TriviaDifficultyFilter,
} from '@wordchain/shared';
import { Clock, Hash, KeyRound, Layers, Shield, Sparkles, X } from 'lucide-react';
import React, { useState } from 'react';
import { useTriviaGame } from '../../context/TriviaGameContext.js';

interface TriviaPrivateRoomModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const DIFFICULTY_OPTIONS: { value: TriviaDifficultyFilter; label: string }[] = [
  { value: 'ALL', label: 'Balanced (3 Easy · 4 Med · 3 Hard)' },
  { value: 'EASY', label: 'Foundations (Easy)' },
  { value: 'MEDIUM', label: 'Executive (Medium)' },
  { value: 'HARD', label: 'Grandmaster (Hard)' },
];

export const TriviaPrivateRoomModal: React.FC<TriviaPrivateRoomModalProps> = ({
  isOpen,
  onClose,
}) => {
  const { createPrivateRoom, joinRoom } = useTriviaGame();
  const [tab, setTab] = useState<'HOST' | 'JOIN'>('HOST');
  const [category, setCategory] = useState<TriviaCategoryId>(DEFAULT_TRIVIA_SETTINGS.category);
  const [difficulty, setDifficulty] = useState<TriviaDifficultyFilter>(DEFAULT_TRIVIA_SETTINGS.difficulty);
  const [wagerSec, setWagerSec] = useState<number>(DEFAULT_TRIVIA_SETTINGS.wagerSec);
  const [answerSec, setAnswerSec] = useState<number>(DEFAULT_TRIVIA_SETTINGS.answerSec);
  const [roomCode, setRoomCode] = useState('');

  if (!isOpen) return null;

  const handleHost = () => {
    createPrivateRoom({ category, difficulty, wagerSec, answerSec });
    onClose();
  };

  const handleJoin = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = roomCode.trim().toUpperCase();
    if (cleaned.length < 4) return;
    joinRoom(cleaned);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-[#03050A]/85 backdrop-blur-xl animate-fadeIn">
      <div className="relative w-full max-w-lg max-h-[92dvh] overflow-y-auto rounded-3xl obsidian-panel shadow-obsidian">
        <div className="h-[2px] w-full bg-gradient-to-r from-amber-300 via-violet-500 to-cyan-400" />
        <div className="absolute -top-24 -right-24 w-64 h-64 bg-violet-500/15 blur-3xl rounded-full pointer-events-none" />

        {/* Header */}
        <div className="relative z-10 px-4 sm:px-6 py-4 sm:py-5 border-b border-slate-800/90 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-violet-500/15 border border-violet-400/30 flex items-center justify-center text-violet-300 shrink-0">
              <KeyRound className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[10px] font-mono font-bold uppercase tracking-[0.18em] text-amber-400 block">
                Private Briefing
              </span>
              <h2 className="text-base sm:text-lg font-black text-white">TriviaLab Private Room</h2>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800/80 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Mode Switcher */}
        <div className="relative z-10 px-6 pt-5">
          <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-slate-950 border border-slate-800/90">
            <button
              type="button"
              onClick={() => setTab('HOST')}
              className={`py-2 rounded-lg text-xs font-mono font-bold uppercase tracking-wider transition-all cursor-pointer ${
                tab === 'HOST'
                  ? 'bg-violet-500/20 text-violet-200 border border-violet-400/40'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Configure &amp; Host
            </button>
            <button
              type="button"
              onClick={() => setTab('JOIN')}
              className={`py-2 rounded-lg text-xs font-mono font-bold uppercase tracking-wider transition-all cursor-pointer ${
                tab === 'JOIN'
                  ? 'bg-amber-500/20 text-amber-200 border border-amber-400/40'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Join by Code
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="relative z-10 p-6 space-y-5">
          {tab === 'HOST' ? (
            <>
              <div className="space-y-2">
                <label className="text-[11px] font-mono uppercase tracking-[0.14em] text-slate-400 font-bold flex items-center gap-1.5">
                  <Layers className="w-3.5 h-3.5 text-violet-400" />
                  <span>Question Deck</span>
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as TriviaCategoryId)}
                  className="w-full rounded-xl bg-slate-950 border border-slate-800 focus:border-violet-400 px-3.5 py-2.5 text-sm font-semibold text-slate-100 outline-none"
                >
                  <option value="MIXED">
                    Pinoy Executive Mix (All {TRIVIA_CATEGORIES.length} Domains · {TRIVIA_QUESTION_BANK.length} Qs)
                  </option>
                  {TRIVIA_CATEGORIES.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      [{cat.shortCode}] {cat.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-2">
                <label className="text-[11px] font-mono uppercase tracking-[0.14em] text-slate-400 font-bold flex items-center gap-1.5">
                  <Shield className="w-3.5 h-3.5 text-amber-400" />
                  <span>Difficulty Profile</span>
                </label>
                <select
                  value={difficulty}
                  onChange={(e) => setDifficulty(e.target.value as TriviaDifficultyFilter)}
                  className="w-full rounded-xl bg-slate-950 border border-slate-800 focus:border-amber-400 px-3.5 py-2.5 text-sm font-semibold text-slate-100 outline-none"
                >
                  {DIFFICULTY_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-[11px] font-mono uppercase tracking-[0.14em] text-slate-400 font-bold flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-violet-400" />
                    <span>Stake Clock</span>
                  </label>
                  <div className="grid grid-cols-3 gap-1.5">
                    {TRIVIA_WAGER_PRESETS.map((sec) => (
                      <button
                        key={sec}
                        type="button"
                        onClick={() => setWagerSec(sec)}
                        className={`py-2 rounded-xl text-xs font-mono font-bold border transition-all cursor-pointer ${
                          wagerSec === sec
                            ? 'bg-violet-500/20 border-violet-400 text-violet-200'
                            : 'bg-slate-950 border-slate-800 text-slate-400 hover:border-slate-700'
                        }`}
                      >
                        {sec}s
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-[11px] font-mono uppercase tracking-[0.14em] text-slate-400 font-bold flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-amber-400" />
                    <span>Answer Clock</span>
                  </label>
                  <div className="grid grid-cols-4 gap-1.5">
                    {TRIVIA_ANSWER_PRESETS.map((sec) => (
                      <button
                        key={sec}
                        type="button"
                        onClick={() => setAnswerSec(sec)}
                        className={`py-2 rounded-xl text-xs font-mono font-bold border transition-all cursor-pointer ${
                          answerSec === sec
                            ? 'bg-amber-500/20 border-amber-400 text-amber-200'
                            : 'bg-slate-950 border-slate-800 text-slate-400 hover:border-slate-700'
                        }`}
                      >
                        {sec}s
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="rounded-xl bg-slate-950/90 border border-slate-800/80 px-4 py-3 text-xs text-slate-400 flex items-center justify-between">
                <span>Format: 10 Questions · 1–10 Unique Stakes (Max 55 pts)</span>
                <span className="font-mono text-emerald-400 font-bold">2–8P</span>
              </div>

              <button
                type="button"
                onClick={handleHost}
                className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-violet-500 via-purple-500 to-amber-500 hover:from-violet-400 hover:to-amber-400 text-slate-950 font-black text-sm flex items-center justify-center gap-2 shadow-lg transition-all cursor-pointer"
              >
                <Sparkles className="w-4 h-4" />
                <span>Create Private Lobby</span>
              </button>
            </>
          ) : (
            <form onSubmit={handleJoin} className="space-y-4">
              <p className="text-xs text-slate-400 leading-relaxed">
                Enter the 6-character invite code shared by your TriviaLab room host.
              </p>
              <div className="relative">
                <Hash className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  maxLength={8}
                  value={roomCode}
                  onChange={(e) => setRoomCode(e.target.value.toUpperCase())}
                  placeholder="EX: LAB492"
                  autoFocus
                  className="w-full pl-10 pr-4 py-3.5 rounded-xl bg-slate-950 border border-slate-700 focus:border-violet-400 outline-none font-mono font-black text-base text-white uppercase tracking-[0.25em]"
                />
              </div>
              <button
                type="submit"
                disabled={roomCode.trim().length < 4}
                className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-amber-400 to-violet-500 disabled:opacity-40 text-slate-950 font-black text-sm transition-all cursor-pointer"
              >
                Join TriviaLab Room
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
