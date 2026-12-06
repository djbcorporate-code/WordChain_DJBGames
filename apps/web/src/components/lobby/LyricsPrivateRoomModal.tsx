import {
  DEFAULT_LYRICS_SETTINGS,
  LYRICS_CATEGORIES,
  LYRICS_QUESTION_COUNTS,
  LYRICS_TIME_PRESETS,
  LyricsCategoryId,
  LyricsDifficultyFilter,
} from '@wordchain/shared';
import { Clock, Hash, Music, Sparkles, X } from 'lucide-react';
import React, { useState } from 'react';
import { useLyricsGame } from '../../context/LyricsGameContext.js';

interface LyricsPrivateRoomModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const LyricsPrivateRoomModal: React.FC<LyricsPrivateRoomModalProps> = ({
  isOpen,
  onClose,
}) => {
  const { createPrivateRoom, joinRoom } = useLyricsGame();
  const [tab, setTab] = useState<'HOST' | 'JOIN'>('HOST');
  const [category, setCategory] = useState<LyricsCategoryId>(DEFAULT_LYRICS_SETTINGS.category);
  const [difficulty, setDifficulty] = useState<LyricsDifficultyFilter>(DEFAULT_LYRICS_SETTINGS.difficulty);
  const [questionCount, setQuestionCount] = useState<10 | 15 | 20>(DEFAULT_LYRICS_SETTINGS.questionCount);
  const [timePerQuestionSec, setTimePerQuestionSec] = useState<10 | 15 | 20>(
    DEFAULT_LYRICS_SETTINGS.timePerQuestionSec
  );
  const [roomCode, setRoomCode] = useState('');

  if (!isOpen) return null;

  const handleHost = () => {
    createPrivateRoom({ category, difficulty, questionCount, timePerQuestionSec });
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
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-[#070510]/85 backdrop-blur-xl animate-fadeIn">
      <div className="relative w-full max-w-md max-h-[92dvh] overflow-y-auto rounded-[28px] bg-[#0B0816] border border-violet-500/30 shadow-[0_24px_80px_rgba(124,58,237,0.28)]">
        <div className="h-[3px] w-full bg-gradient-to-r from-pink-500 via-violet-500 to-cyan-400" />

        {/* Header */}
        <div className="px-4 sm:px-6 py-3.5 sm:py-4 border-b border-white/[0.08] flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-violet-500/20 border border-violet-400/35 flex items-center justify-center text-violet-300">
              <Music className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[10px] font-mono font-bold uppercase tracking-[0.16em] text-pink-400 block">
                Guess The Lyrics
              </span>
              <h2 className="text-base font-display font-black text-white">Multiplayer Room</h2>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-white/[0.06] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Mode Switcher */}
        <div className="px-6 pt-4">
          <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-[#16102B] border border-white/[0.06]">
            <button
              type="button"
              onClick={() => setTab('HOST')}
              className={`py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                tab === 'HOST' ? 'bg-violet-600 text-white' : 'text-slate-400 hover:text-white'
              }`}
            >
              Create Private Room
            </button>
            <button
              type="button"
              onClick={() => setTab('JOIN')}
              className={`py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                tab === 'JOIN' ? 'bg-pink-600 text-white' : 'text-slate-400 hover:text-white'
              }`}
            >
              Join by Code
            </button>
          </div>
        </div>

        <div className="p-6 space-y-4">
          {tab === 'HOST' ? (
            <>
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-300 block">Music Category</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as LyricsCategoryId)}
                  className="w-full rounded-xl bg-[#16102B] border border-white/[0.1] focus:border-violet-400 px-3.5 py-2.5 text-sm font-semibold text-white outline-none"
                >
                  <option value="ALL_RANDOM">All Random (230+ Songs)</option>
                  {LYRICS_CATEGORIES.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-300 block">Difficulty</label>
                <select
                  value={difficulty}
                  onChange={(e) => setDifficulty(e.target.value as LyricsDifficultyFilter)}
                  className="w-full rounded-xl bg-[#16102B] border border-white/[0.1] focus:border-violet-400 px-3.5 py-2.5 text-sm font-semibold text-white outline-none"
                >
                  <option value="ALL">Mixed (All Levels)</option>
                  <option value="EASY">Easy</option>
                  <option value="NORMAL">Normal</option>
                  <option value="HARD">Hard</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-300 block">Questions</label>
                  <div className="grid grid-cols-3 gap-1.5">
                    {LYRICS_QUESTION_COUNTS.map((cnt) => (
                      <button
                        key={cnt}
                        type="button"
                        onClick={() => setQuestionCount(cnt)}
                        className={`py-2 rounded-xl text-xs font-mono font-bold border cursor-pointer ${
                          questionCount === cnt
                            ? 'bg-violet-600 border-violet-400 text-white'
                            : 'bg-[#16102B] border-white/[0.08] text-slate-400'
                        }`}
                      >
                        {cnt}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-300 flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5 text-cyan-400" />
                    <span>Timer</span>
                  </label>
                  <div className="grid grid-cols-3 gap-1.5">
                    {LYRICS_TIME_PRESETS.map((sec) => (
                      <button
                        key={sec}
                        type="button"
                        onClick={() => setTimePerQuestionSec(sec)}
                        className={`py-2 rounded-xl text-xs font-mono font-bold border cursor-pointer ${
                          timePerQuestionSec === sec
                            ? 'bg-cyan-500/25 border-cyan-400 text-cyan-200'
                            : 'bg-[#16102B] border-white/[0.08] text-slate-400'
                        }`}
                      >
                        {sec}s
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={handleHost}
                className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-500 hover:to-purple-500 text-white font-black text-sm flex items-center justify-center gap-2 shadow-[0_10px_28px_rgba(124,58,237,0.4)] cursor-pointer"
              >
                <Sparkles className="w-4 h-4" />
                <span>Create Private Room</span>
              </button>
            </>
          ) : (
            <form onSubmit={handleJoin} className="space-y-4">
              <p className="text-xs text-slate-400">
                Enter the room code shared by your host (e.g., <span className="font-mono text-violet-300">LYR829</span>).
              </p>
              <div className="relative">
                <Hash className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  maxLength={8}
                  value={roomCode}
                  onChange={(e) => setRoomCode(e.target.value.toUpperCase())}
                  placeholder="LYR829"
                  autoFocus
                  className="w-full pl-10 pr-4 py-3.5 rounded-xl bg-[#16102B] border border-violet-500/30 focus:border-violet-400 outline-none font-mono font-black text-base text-white uppercase tracking-[0.22em]"
                />
              </div>
              <button
                type="submit"
                disabled={roomCode.trim().length < 4}
                className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-pink-600 to-violet-600 disabled:opacity-40 text-white font-black text-sm cursor-pointer"
              >
                Join Room
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
