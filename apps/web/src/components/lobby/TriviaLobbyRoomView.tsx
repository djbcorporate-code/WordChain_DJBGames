import {
  getTriviaCategoryLabel,
  TRIVIA_ANSWER_PRESETS,
  TRIVIA_CATEGORIES,
  TRIVIA_WAGER_PRESETS,
  TriviaCategoryId,
  TriviaDifficultyFilter,
} from '@wordchain/shared';
import {
  AlertCircle,
  Bot,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  Crown,
  Layers,
  LogOut,
  Play,
  Settings2,
  Shield,
  UserMinus,
  Users,
} from 'lucide-react';
import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext.js';
import { useTriviaGame } from '../../context/TriviaGameContext.js';
import { RankEmblem } from '../RankEmblem.js';
import { OpenMicControlBar } from '../voice/OpenMicControlBar.js';
import { LobbyChatBox } from './LobbyChatBox.js';

export const TriviaLobbyRoomView: React.FC = () => {
  const { user } = useAuth();
  const {
    triviaRoom,
    chatMessages,
    error,
    clearError,
    toggleReady,
    addGuestPlayer,
    startMatch,
    kickPlayer,
    leaveRoom,
    sendChatMessage,
    updateSettings,
  } = useTriviaGame();

  const [copied, setCopied] = useState(false);

  if (!triviaRoom || !user) return null;

  const isHost = triviaRoom.hostUserId === user.id;
  const me = triviaRoom.players.find((p) => p.userId === user.id);
  const allReady = triviaRoom.players.every((p) => p.isReady);
  const canStart = isHost && triviaRoom.players.length >= triviaRoom.minPlayers && allReady;

  const handleCopyCode = () => {
    navigator.clipboard?.writeText(triviaRoom.roomCode).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="w-full min-w-0 max-w-6xl mx-auto px-3 sm:px-6 py-4 sm:py-8 space-y-5 sm:space-y-6 animate-fadeIn">
      {/* Top Executive Briefing Header */}
      <div className="rounded-3xl obsidian-panel overflow-hidden shadow-obsidian relative">
        <div className="h-[2px] w-full bg-gradient-to-r from-amber-300 via-violet-500 to-cyan-400" />
        <div className="p-5 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-4 relative">
        <div className="absolute -top-20 -right-20 w-64 h-64 bg-violet-500/10 blur-3xl rounded-full pointer-events-none" />

        <div className="relative z-10 space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[10px] font-mono font-black uppercase tracking-[0.18em] px-2.5 py-0.5 rounded-full bg-violet-500/15 border border-violet-400/30 text-violet-300">
              CEO Labs · TriviaLab Lobby
            </span>
            <span className="text-[10px] font-mono font-bold uppercase px-2.5 py-0.5 rounded-full bg-amber-500/15 border border-amber-400/30 text-amber-300">
              {triviaRoom.mode} · 10 Rounds
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
            {getTriviaCategoryLabel(triviaRoom.settings.category)}
          </h1>
          <p className="text-xs text-slate-400 font-mono">
            Difficulty: <span className="text-slate-200 font-bold">{triviaRoom.settings.difficulty}</span> · Stake Clock:{' '}
            <span className="text-violet-300 font-bold">{triviaRoom.settings.wagerSec}s</span> · Answer Clock:{' '}
            <span className="text-amber-300 font-bold">{triviaRoom.settings.answerSec}s</span>
          </p>
        </div>

        {/* Room Code & Exit */}
        <div className="relative z-10 flex items-center gap-3 self-start md:self-auto">
          <button
            onClick={handleCopyCode}
            className="px-4 py-2.5 rounded-2xl bg-slate-950 border border-slate-700 hover:border-violet-400/70 flex items-center gap-3 transition-all cursor-pointer"
            title="Copy Room Code"
          >
            <div className="text-left">
              <span className="text-[9px] font-mono uppercase tracking-[0.18em] text-slate-500 block">
                Room Code
              </span>
              <span className="font-mono font-black text-lg tracking-[0.2em] text-white">
                {triviaRoom.roomCode}
              </span>
            </div>
            {copied ? (
              <Check className="w-4 h-4 text-emerald-400" />
            ) : (
              <Copy className="w-4 h-4 text-slate-400" />
            )}
          </button>

          <button
            onClick={leaveRoom}
            className="px-3.5 py-3 rounded-2xl bg-white/[0.04] hover:bg-rose-500/15 border border-white/[0.08] hover:border-rose-500/40 text-slate-400 hover:text-rose-300 transition-all cursor-pointer"
            title="Leave Lobby"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
        </div>
      </div>

      {/* Error Notice */}
      {error && (
        <div className="rounded-2xl bg-rose-950/50 border border-rose-500/40 px-4 py-3 flex items-center justify-between text-xs text-rose-200">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
            <span>{error}</span>
          </div>
          <button onClick={clearError} className="text-rose-300 hover:text-white font-bold">
            Dismiss
          </button>
        </div>
      )}

      {/* Main 2-Column Executive Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Roster & Controls */}
        <div className="lg:col-span-7 space-y-5">
          {/* Roster Card */}
          <div className="rounded-3xl bg-[#0B101E] border border-slate-800/90 p-5 sm:p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Users className="w-4 h-4 text-violet-400" />
                <h2 className="text-sm font-mono font-black uppercase tracking-[0.14em] text-slate-200">
                  Seated Contenders ({triviaRoom.players.length}/{triviaRoom.maxPlayers})
                </h2>
              </div>

              {isHost && triviaRoom.players.length < triviaRoom.maxPlayers && (
                <button
                  onClick={addGuestPlayer}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs font-bold text-amber-300 transition-all cursor-pointer"
                >
                  <Bot className="w-3.5 h-3.5" />
                  <span>Add AI Scholar</span>
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {triviaRoom.players.map((p) => {
                const isRoomHost = p.userId === triviaRoom.hostUserId;
                const isBot = p.userId.startsWith('guest-bot-');
                const isMe = p.userId === user.id;

                return (
                  <div
                    key={p.userId}
                    className={`rounded-2xl p-3.5 border transition-all flex items-center justify-between gap-2 ${
                      p.isReady
                        ? 'bg-slate-950/90 border-emerald-500/35'
                        : 'bg-slate-950/60 border-slate-800/90'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-500/20 to-amber-500/20 border border-slate-700 flex items-center justify-center font-mono font-black text-xs text-white shrink-0">
                        {isBot ? <Bot className="w-4 h-4 text-amber-300" /> : p.username.slice(0, 2).toUpperCase()}
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <span className="font-bold text-sm text-white truncate">{p.username}</span>
                          {isRoomHost && <Crown className="w-3.5 h-3.5 text-amber-400 shrink-0" />}
                          {isMe && (
                            <span className="text-[9px] font-mono uppercase px-1.5 py-0.5 rounded bg-violet-500/20 text-violet-300 font-bold">
                              YOU
                            </span>
                          )}
                        </div>
                        <div className="mt-0.5">
                          <RankEmblem tier={p.tier} division={p.division} size="sm" />
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <span
                        className={`text-[10px] font-mono font-bold uppercase px-2 py-0.5 rounded-lg border ${
                          p.isReady
                            ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
                            : 'bg-slate-900 text-slate-500 border-slate-800'
                        }`}
                      >
                        {p.isReady ? 'READY' : 'WAIT'}
                      </span>

                      {isHost && !isMe && (
                        <button
                          onClick={() => kickPlayer(p.userId)}
                          className="p-1.5 rounded-lg text-slate-500 hover:text-rose-400 hover:bg-rose-500/15 transition-colors cursor-pointer"
                          title={`Remove ${p.username}`}
                        >
                          <UserMinus className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Action Bar */}
            <div className="pt-2 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
              {!isHost && me && (
                <button
                  onClick={() => toggleReady(!me.isReady)}
                  className={`flex-1 py-3.5 rounded-2xl font-black text-sm flex items-center justify-center gap-2 transition-all cursor-pointer ${
                    me.isReady
                      ? 'bg-slate-800 text-slate-200 hover:bg-slate-700 border border-slate-700'
                      : 'bg-gradient-to-r from-emerald-500 to-teal-400 text-slate-950 shadow-glowEmerald'
                  }`}
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>{me.isReady ? 'Cancel Ready' : 'Mark Ready'}</span>
                </button>
              )}

              {isHost && (
                <button
                  onClick={startMatch}
                  disabled={!canStart}
                  className="flex-1 py-3.5 rounded-2xl bg-gradient-to-r from-violet-500 via-purple-500 to-amber-500 hover:from-violet-400 hover:to-amber-400 disabled:opacity-40 disabled:cursor-not-allowed text-slate-950 font-black text-sm flex items-center justify-center gap-2 shadow-lg transition-all cursor-pointer"
                >
                  <Play className="w-4 h-4 fill-current" />
                  <span>
                    {triviaRoom.players.length < triviaRoom.minPlayers
                      ? 'Need at Least 2 Players (or Add AI Scholar)'
                      : !allReady
                      ? 'Waiting for All Players to Ready...'
                      : 'Launch 10-Round TriviaLab Match'}
                  </span>
                </button>
              )}
            </div>
          </div>

          {/* Live Host Settings Card (Private Rooms) */}
          {triviaRoom.mode === 'PRIVATE' && (
            <div className="rounded-3xl bg-[#0B101E] border border-slate-800/90 p-5 sm:p-6 space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Settings2 className="w-4 h-4 text-amber-400" />
                  <h3 className="text-xs font-mono font-black uppercase tracking-[0.14em] text-slate-200">
                    Match Configuration {isHost ? '(Host Live Edit)' : '(Host Controlled)'}
                  </h3>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-mono uppercase tracking-wider text-slate-400 flex items-center gap-1">
                    <Layers className="w-3 h-3 text-violet-400" /> Category Deck
                  </label>
                  <select
                    disabled={!isHost}
                    value={triviaRoom.settings.category}
                    onChange={(e) => updateSettings({ category: e.target.value as TriviaCategoryId })}
                    className="w-full rounded-xl bg-slate-950 border border-slate-800 disabled:opacity-60 px-3 py-2 text-xs font-bold text-slate-100 outline-none focus:border-violet-400"
                  >
                    <option value="MIXED">Pinoy Executive Mix (All {TRIVIA_CATEGORIES.length})</option>
                    {TRIVIA_CATEGORIES.map((c) => (
                      <option key={c.id} value={c.id}>
                        [{c.shortCode}] {c.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] font-mono uppercase tracking-wider text-slate-400 flex items-center gap-1">
                    <Shield className="w-3 h-3 text-amber-400" /> Difficulty
                  </label>
                  <select
                    disabled={!isHost}
                    value={triviaRoom.settings.difficulty}
                    onChange={(e) =>
                      updateSettings({ difficulty: e.target.value as TriviaDifficultyFilter })
                    }
                    className="w-full rounded-xl bg-slate-950 border border-slate-800 disabled:opacity-60 px-3 py-2 text-xs font-bold text-slate-100 outline-none focus:border-amber-400"
                  >
                    <option value="ALL">Balanced (3E · 4M · 3H)</option>
                    <option value="EASY">Foundations (Easy)</option>
                    <option value="MEDIUM">Executive (Medium)</option>
                    <option value="HARD">Grandmaster (Hard)</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] font-mono uppercase tracking-wider text-slate-400 flex items-center gap-1">
                    <Clock className="w-3 h-3 text-violet-400" /> Stake Clock
                  </label>
                  <div className="grid grid-cols-3 gap-1.5">
                    {TRIVIA_WAGER_PRESETS.map((sec) => (
                      <button
                        key={sec}
                        type="button"
                        disabled={!isHost}
                        onClick={() => updateSettings({ wagerSec: sec })}
                        className={`py-1.5 rounded-lg text-xs font-mono font-bold border transition-all ${
                          triviaRoom.settings.wagerSec === sec
                            ? 'bg-violet-500/20 border-violet-400 text-violet-200'
                            : 'bg-slate-950 border-slate-800 text-slate-500'
                        }`}
                      >
                        {sec}s
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] font-mono uppercase tracking-wider text-slate-400 flex items-center gap-1">
                    <Clock className="w-3 h-3 text-amber-400" /> Answer Clock
                  </label>
                  <div className="grid grid-cols-4 gap-1.5">
                    {TRIVIA_ANSWER_PRESETS.map((sec) => (
                      <button
                        key={sec}
                        type="button"
                        disabled={!isHost}
                        onClick={() => updateSettings({ answerSec: sec })}
                        className={`py-1.5 rounded-lg text-xs font-mono font-bold border transition-all ${
                          triviaRoom.settings.answerSec === sec
                            ? 'bg-amber-500/20 border-amber-400 text-amber-200'
                            : 'bg-slate-950 border-slate-800 text-slate-500'
                        }`}
                      >
                        {sec}s
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Right: Voice & Lobby Comms */}
        <div className="lg:col-span-5 space-y-4">
          <OpenMicControlBar />
          <LobbyChatBox
            messages={chatMessages}
            onSend={sendChatMessage}
            maxHeight="max-h-[420px]"
          />
        </div>
      </div>
    </div>
  );
};
