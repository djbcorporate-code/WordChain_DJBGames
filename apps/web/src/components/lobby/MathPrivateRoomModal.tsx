import {
  DEFAULT_MATH_DIFFICULTY,
  MATH_DIFFICULTY_CONFIGS,
  MATH_DIFFICULTY_ORDER,
  MathDifficulty,
  MathOperationMode,
} from '@wordchain/shared';
import { Calculator, Gauge, Hash, KeyRound, PlusCircle, Timer, Users, X } from 'lucide-react';
import React, { useState } from 'react';
import { useMathGame } from '../../context/MathGameContext.js';

interface MathPrivateRoomModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const OP_MODES: { value: MathOperationMode; label: string; desc: string }[] = [
  { value: 'MIXED', label: 'Balanced Mix (+ − × ÷)', desc: 'All 4 operations rotated across 10 rounds' },
  { value: 'ADD', label: 'Addition (+)', desc: 'Pure rapid sum chains' },
  { value: 'SUBTRACT', label: 'Subtraction (−)', desc: 'Left-to-right differences (negatives allowed)' },
  { value: 'MULTIPLY', label: 'Multiplication (×)', desc: 'Product speed sprints' },
  { value: 'DIVIDE', label: 'Division (÷ Choices)', desc: '4-choice decimal quotients · 1 shot per round' },
];

export const MathPrivateRoomModal: React.FC<MathPrivateRoomModalProps> = ({ isOpen, onClose }) => {
  const { createPrivateRoom, joinRoom, error } = useMathGame();
  const [activeTab, setActiveTab] = useState<'CREATE' | 'JOIN'>('CREATE');
  const [operationMode, setOperationMode] = useState<MathOperationMode>('MIXED');
  const [difficulty, setDifficulty] = useState<MathDifficulty>(DEFAULT_MATH_DIFFICULTY);
  const [raceTimerSec, setRaceTimerSec] = useState<number>(60);
  const [joinCode, setJoinCode] = useState('');

  if (!isOpen) return null;

  const handleCreate = () => {
    createPrivateRoom(operationMode, raceTimerSec, difficulty);
    onClose();
  };

  const handleJoin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!joinCode.trim()) return;
    joinRoom(joinCode);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-[#03050A]/85 backdrop-blur-xl animate-fadeIn">
      <div className="relative w-full max-w-lg max-h-[92dvh] overflow-y-auto obsidian-panel rounded-3xl p-4 sm:p-7 shadow-obsidian space-y-4 sm:space-y-5">
        <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-amber-300 via-amber-500 to-orange-500" />
        <button
          onClick={onClose}
          className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-white/[0.07] transition-colors absolute right-3.5 top-3.5 sm:right-5 sm:top-5 cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-amber-400/15 border border-amber-400/30 flex items-center justify-center text-amber-300">
            <Calculator className="w-6 h-6" />
          </div>
          <div>
            <span className="text-[9px] font-mono uppercase tracking-[0.18em] text-amber-400 font-bold block">
              MathBlitz Lobby
            </span>
            <h2 className="text-xl font-display font-bold text-white">MathBlitz Private Room</h2>
            <p className="text-xs text-slate-400">Host 2–6 players · Custom operation &amp; race timer</p>
          </div>
        </div>

        {/* Tabs */}
        <div className="grid grid-cols-2 gap-2 obsidian-inset p-1.5 rounded-2xl">
          <button
            onClick={() => setActiveTab('CREATE')}
            className={`py-2.5 rounded-xl text-xs font-black transition-all flex items-center justify-center gap-1.5 ${
              activeTab === 'CREATE'
                ? 'bg-gradient-to-r from-amber-400 to-orange-500 text-slate-950 shadow-md'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <PlusCircle className="w-4 h-4" /> Host Lobby
          </button>
          <button
            onClick={() => setActiveTab('JOIN')}
            className={`py-2.5 rounded-xl text-xs font-black transition-all flex items-center justify-center gap-1.5 ${
              activeTab === 'JOIN'
                ? 'bg-gradient-to-r from-amber-400 to-orange-500 text-slate-950 shadow-md'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <KeyRound className="w-4 h-4" /> Join by Code
          </button>
        </div>

        {error && (
          <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs">
            {error}
          </div>
        )}

        {activeTab === 'CREATE' ? (
          <div className="space-y-4">
            <div className="space-y-2">
              <label className="text-xs font-mono uppercase text-slate-400 font-bold block">
                Operation Focus
              </label>
              <div className="grid grid-cols-1 gap-2 max-h-52 overflow-y-auto pr-1">
                {OP_MODES.map((m) => (
                  <button
                    key={m.value}
                    type="button"
                    onClick={() => setOperationMode(m.value)}
                    className={`p-3 rounded-xl border text-left transition-all flex items-center justify-between ${
                      operationMode === m.value
                        ? 'bg-amber-500/15 border-amber-400/60 text-white'
                        : 'bg-slate-900/70 border-slate-800 text-slate-300 hover:border-slate-700'
                    }`}
                  >
                    <div>
                      <div className="font-bold text-xs sm:text-sm">{m.label}</div>
                      <div className="text-[11px] text-slate-400">{m.desc}</div>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-mono uppercase text-slate-400 font-bold flex items-center gap-1.5">
                <Gauge className="w-3.5 h-3.5 text-cyan-400" />
                <span>
                  Number Difficulty ({MATH_DIFFICULTY_CONFIGS[difficulty].label}:{' '}
                  {MATH_DIFFICULTY_CONFIGS[difficulty].minNumber}–{MATH_DIFFICULTY_CONFIGS[difficulty].maxNumber})
                </span>
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {MATH_DIFFICULTY_ORDER.map((diffKey) => {
                  const cfg = MATH_DIFFICULTY_CONFIGS[diffKey];
                  const active = difficulty === diffKey;
                  return (
                    <button
                      key={diffKey}
                      type="button"
                      onClick={() => setDifficulty(diffKey)}
                      className={`px-2.5 py-2 rounded-xl border text-left transition-all ${
                        active
                          ? 'bg-cyan-500/20 border-cyan-400 text-cyan-200'
                          : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-white'
                      }`}
                    >
                      <div className="text-xs font-black leading-tight">{cfg.label}</div>
                      <div className="text-[10px] font-mono opacity-80">
                        {cfg.minNumber}–{cfg.maxNumber}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-mono uppercase text-slate-400 font-bold flex items-center gap-1.5">
                <Timer className="w-3.5 h-3.5 text-amber-400" />
                <span>Solve Window per Round ({raceTimerSec}s)</span>
              </label>
              <div className="grid grid-cols-3 gap-2">
                {[30, 60, 90].map((sec) => (
                  <button
                    key={sec}
                    type="button"
                    onClick={() => setRaceTimerSec(sec)}
                    className={`py-2 rounded-xl border font-mono text-xs font-bold transition-all ${
                      raceTimerSec === sec
                        ? 'bg-amber-500/20 border-amber-400 text-amber-300'
                        : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-white'
                    }`}
                  >
                    {sec}s
                  </button>
                ))}
              </div>
            </div>

            <button
              onClick={handleCreate}
              className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-amber-400 to-orange-500 text-slate-950 font-black text-sm shadow-glow hover:scale-[1.01] transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              <Users className="w-4 h-4" />
              <span>Create 2–6 Player Room</span>
            </button>
          </div>
        ) : (
          <form onSubmit={handleJoin} className="space-y-4">
            <div className="space-y-2">
              <label className="text-xs font-mono uppercase text-slate-400 font-bold block">
                Enter 6-Character Room Code
              </label>
              <div className="relative">
                <Hash className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  maxLength={8}
                  value={joinCode}
                  onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
                  placeholder="ABC123"
                  className="w-full pl-10 pr-4 py-3 rounded-xl bg-slate-950 border border-slate-700 focus:border-amber-400 outline-none font-mono font-bold text-lg text-white tracking-widest uppercase"
                  autoFocus
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={joinCode.trim().length < 4}
              className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-amber-400 to-orange-500 disabled:opacity-40 text-slate-950 font-black text-sm shadow-glow transition-all cursor-pointer"
            >
              Join Lobby
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
