import {
  NOREPEAT_CATEGORIES,
  NOREPEAT_DEFAULT_SETTINGS,
  NoRepeatCategoryId,
} from '@wordchain/shared';
import { Clock, Heart, KeyRound, Play, ShieldBan, X } from 'lucide-react';
import React, { useState } from 'react';
import { useNoRepeatGame } from '../../context/NoRepeatGameContext.js';

interface NoRepeatPrivateRoomModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const NoRepeatPrivateRoomModal: React.FC<NoRepeatPrivateRoomModalProps> = ({
  isOpen,
  onClose,
}) => {
  const { createPrivateRoom, joinRoomByCode } = useNoRepeatGame();
  const [tab, setTab] = useState<'HOST' | 'JOIN'>('HOST');
  const [category, setCategory] = useState<NoRepeatCategoryId>('ALL');
  const [initialTimerSec, setInitialTimerSec] = useState<number>(
    NOREPEAT_DEFAULT_SETTINGS.initialTimerSec
  );
  const [startingLives, setStartingLives] = useState<number>(3);
  const [roomCode, setRoomCode] = useState('');

  if (!isOpen) return null;

  const handleHost = (e: React.FormEvent) => {
    e.preventDefault();
    createPrivateRoom({
      category,
      initialTimerSec,
      minTimerSec: 5,
      startingLives,
      maxLevels: 20,
    });
    onClose();
  };

  const handleJoin = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = roomCode.trim().toUpperCase();
    if (cleaned.length < 4) return;
    joinRoomByCode(cleaned);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-3 sm:p-4 bg-black/80 backdrop-blur-md">
      <div className="relative w-full max-w-lg max-h-[92dvh] overflow-y-auto rounded-3xl obsidian-panel border border-orange-400/30 shadow-obsidian animate-fadeIn">
        <div className="h-[2px] w-full bg-gradient-to-r from-orange-400 via-rose-500 to-lime-400" />

        <div className="flex items-center justify-between px-5 py-4 border-b border-white/[0.08]">
          <div className="flex items-center gap-2.5">
            <ShieldBan className="w-5 h-5 text-orange-400" />
            <h2 className="text-sm font-mono font-black uppercase tracking-[0.18em] text-white">
              MindDodge · Private Room
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="grid grid-cols-2 border-b border-white/[0.08] bg-black/30">
          <button
            type="button"
            onClick={() => setTab('HOST')}
            className={`py-3 text-xs font-mono font-black uppercase tracking-widest cursor-pointer ${
              tab === 'HOST'
                ? 'bg-orange-500/15 text-orange-300 border-b-2 border-orange-400'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            Host Lobby
          </button>
          <button
            type="button"
            onClick={() => setTab('JOIN')}
            className={`py-3 text-xs font-mono font-black uppercase tracking-widest cursor-pointer ${
              tab === 'JOIN'
                ? 'bg-orange-500/15 text-orange-300 border-b-2 border-orange-400'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            Join by Code
          </button>
        </div>

        {tab === 'HOST' ? (
          <form onSubmit={handleHost} className="p-5 space-y-5">
            <div>
              <label className="block text-[10px] font-mono font-bold uppercase tracking-wider text-slate-400 mb-2">
                Hint Category Pack
              </label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setCategory('ALL')}
                  className={`px-3 py-2 rounded-xl border text-xs font-bold text-left flex items-center gap-2 cursor-pointer ${
                    category === 'ALL'
                      ? 'border-orange-400 bg-orange-500/20 text-white'
                      : 'border-white/10 bg-white/[0.04] text-slate-300 hover:bg-white/[0.08]'
                  }`}
                >
                  <span>🎲</span>
                  <span className="truncate">All Mixed</span>
                </button>
                {NOREPEAT_CATEGORIES.map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setCategory(cat.id)}
                    className={`px-3 py-2 rounded-xl border text-xs font-bold text-left flex items-center gap-2 cursor-pointer ${
                      category === cat.id
                        ? 'border-orange-400 bg-orange-500/20 text-white'
                        : 'border-white/10 bg-white/[0.04] text-slate-300 hover:bg-white/[0.08]'
                    }`}
                  >
                    <span>{cat.emoji}</span>
                    <span className="truncate">{cat.shortLabel}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="flex items-center gap-1.5 text-[10px] font-mono font-bold uppercase tracking-wider text-slate-400 mb-2">
                  <Clock className="w-3.5 h-3.5 text-orange-400" />
                  Level 1 Timer
                </label>
                <div className="grid grid-cols-3 gap-1.5">
                  {[15, 20, 25].map((sec) => (
                    <button
                      key={sec}
                      type="button"
                      onClick={() => setInitialTimerSec(sec)}
                      className={`py-2 rounded-xl border text-xs font-mono font-black cursor-pointer ${
                        initialTimerSec === sec
                          ? 'border-orange-400 bg-orange-500/20 text-orange-200'
                          : 'border-white/10 bg-white/[0.04] text-slate-400 hover:text-white'
                      }`}
                    >
                      {sec}s
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="flex items-center gap-1.5 text-[10px] font-mono font-bold uppercase tracking-wider text-slate-400 mb-2">
                  <Heart className="w-3.5 h-3.5 text-rose-400" />
                  Starting Lives
                </label>
                <div className="grid grid-cols-3 gap-1.5">
                  {[2, 3, 5].map((cnt) => (
                    <button
                      key={cnt}
                      type="button"
                      onClick={() => setStartingLives(cnt)}
                      className={`py-2 rounded-xl border text-xs font-mono font-black cursor-pointer ${
                        startingLives === cnt
                          ? 'border-rose-400 bg-rose-500/20 text-rose-200'
                          : 'border-white/10 bg-white/[0.04] text-slate-400 hover:text-white'
                      }`}
                    >
                      {cnt}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-orange-500 to-rose-500 hover:from-orange-400 hover:to-rose-400 text-slate-950 font-black uppercase tracking-[0.18em] text-xs inline-flex items-center justify-center gap-2 shadow-lg shadow-orange-500/25 cursor-pointer"
            >
              <Play className="w-4 h-4 fill-current" />
              <span>Create Private Lounge (2–8 Players)</span>
            </button>
          </form>
        ) : (
          <form onSubmit={handleJoin} className="p-5 space-y-4">
            <div>
              <label className="block text-[10px] font-mono font-bold uppercase tracking-wider text-slate-400 mb-2">
                6-Character Room Code
              </label>
              <div className="relative">
                <KeyRound className="w-4 h-4 text-orange-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  maxLength={8}
                  value={roomCode}
                  onChange={(e) => setRoomCode(e.target.value.toUpperCase())}
                  placeholder="E.g. X7K9P2"
                  className="w-full pl-10 pr-4 py-3.5 rounded-2xl border border-white/15 bg-black/60 text-white font-mono text-base font-bold tracking-[0.22em] uppercase placeholder:text-slate-600 focus:outline-none focus:border-orange-400"
                />
              </div>
            </div>
            <button
              type="submit"
              disabled={roomCode.trim().length < 4}
              className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-orange-500 to-rose-500 hover:from-orange-400 hover:to-rose-400 disabled:opacity-40 text-slate-950 font-black uppercase tracking-[0.18em] text-xs cursor-pointer"
            >
              Join Private Lobby
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
