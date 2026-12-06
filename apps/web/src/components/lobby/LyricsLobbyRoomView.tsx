import {
  getLyricsCategoryLabel,
  LYRICS_CATEGORIES,
  LYRICS_QUESTION_COUNTS,
  LYRICS_TIME_PRESETS,
  LyricsCategoryId,
  LyricsDifficultyFilter,
} from '@wordchain/shared';
import {
  AlertCircle,
  ArrowLeft,
  Bot,
  Check,
  Copy,
  Settings,
  User,
  UserMinus,
  UserPlus,
} from 'lucide-react';
import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext.js';
import { useLyricsGame } from '../../context/LyricsGameContext.js';
import { OpenMicControlBar } from '../voice/OpenMicControlBar.js';
import { LobbyChatBox } from './LobbyChatBox.js';

const AVATAR_BG_COLORS = [
  'bg-violet-500 text-white',
  'bg-pink-500 text-white',
  'bg-cyan-500 text-slate-950',
  'bg-amber-400 text-slate-950',
  'bg-emerald-500 text-slate-950',
  'bg-indigo-500 text-white',
  'bg-rose-500 text-white',
  'bg-teal-400 text-slate-950',
];

export const LyricsLobbyRoomView: React.FC = () => {
  const { user } = useAuth();
  const {
    lyricsRoom,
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
  } = useLyricsGame();

  const [copied, setCopied] = useState(false);
  const [editingSettings, setEditingSettings] = useState(false);

  if (!lyricsRoom || !user) return null;

  const isHost = lyricsRoom.hostUserId === user.id;
  const me = lyricsRoom.players.find((p) => p.userId === user.id);
  const allReady = lyricsRoom.players.every((p) => p.isReady);
  const canStart = isHost && lyricsRoom.players.length >= lyricsRoom.minPlayers && allReady;

  const handleCopyCode = () => {
    navigator.clipboard?.writeText(lyricsRoom.roomCode).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const difficultyLabel =
    lyricsRoom.settings.difficulty === 'ALL'
      ? 'Mixed (All)'
      : lyricsRoom.settings.difficulty === 'NORMAL'
      ? 'Normal'
      : lyricsRoom.settings.difficulty === 'EASY'
      ? 'Easy'
      : 'Hard';

  return (
    <div className="w-full min-w-0 max-w-5xl mx-auto px-3 sm:px-4 py-4 sm:py-8 animate-fadeIn">
      {error && (
        <div className="mb-4 rounded-2xl bg-rose-950/60 border border-rose-500/40 px-4 py-3 flex items-center justify-between text-xs text-rose-200">
          <span className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
            {error}
          </span>
          <button onClick={clearError} className="font-bold text-rose-300 hover:text-white cursor-pointer">
            Dismiss
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Main Private Room Card (Faithful to Reference Image 4) */}
        <div className="lg:col-span-7 rounded-[30px] bg-[#0B0816] border border-violet-500/25 shadow-[0_24px_80px_rgba(10,6,24,0.85)] p-5 sm:p-6 space-y-5">
          {/* Top Bar */}
          <div className="flex items-center justify-between">
            <button
              onClick={leaveRoom}
              className="p-2 rounded-xl bg-white/[0.04] hover:bg-white/[0.1] text-slate-300 hover:text-white transition-colors cursor-pointer"
              title="Leave Room"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>

            <h1 className="text-sm sm:text-base font-display font-black uppercase tracking-[0.16em] text-white">
              {lyricsRoom.mode === 'PRIVATE' ? 'PRIVATE ROOM' : `${lyricsRoom.mode} LOBBY`}
            </h1>

            <button
              type="button"
              onClick={() => isHost && setEditingSettings((v) => !v)}
              disabled={!isHost}
              className={`p-2 rounded-xl transition-colors ${
                isHost
                  ? editingSettings
                    ? 'bg-violet-600 text-white cursor-pointer'
                    : 'bg-white/[0.04] hover:bg-white/[0.1] text-slate-300 hover:text-white cursor-pointer'
                  : 'opacity-30 text-slate-500 cursor-default'
              }`}
              title={isHost ? 'Toggle Settings Edit' : 'Host Controlled'}
            >
              <Settings className="w-4 h-4" />
            </button>
          </div>

          {/* Room Code Card (Reference Image 4) */}
          <div className="rounded-2xl bg-[#16102B] border border-violet-500/20 py-5 px-4 text-center space-y-2.5">
            <span className="text-[11px] font-mono font-bold uppercase tracking-[0.18em] text-slate-400 block">
              ROOM CODE
            </span>
            <div className="text-3xl sm:text-4xl font-display font-black tracking-[0.18em] text-white">
              {lyricsRoom.roomCode}
            </div>
            <button
              type="button"
              onClick={handleCopyCode}
              className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#241B42] hover:bg-violet-600 border border-violet-400/25 text-xs font-bold text-slate-100 transition-colors cursor-pointer"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Copied!</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5 text-violet-300" />
                  <span>Copy Code</span>
                </>
              )}
            </button>
          </div>

          {/* Players List (Reference Image 4) */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm font-bold text-white">Players</span>
              <span className="text-xs font-mono font-bold text-slate-400">
                {lyricsRoom.players.length} / {lyricsRoom.maxPlayers}
              </span>
            </div>

            <div className="space-y-2.5">
              {lyricsRoom.players.map((p, idx) => {
                const isRoomHost = p.userId === lyricsRoom.hostUserId;
                const isBot = p.userId.startsWith('guest-bot-');
                const isMe = p.userId === user.id;
                const colorClass = AVATAR_BG_COLORS[idx % AVATAR_BG_COLORS.length];

                return (
                  <div
                    key={p.userId}
                    className="rounded-2xl bg-[#16102B] border border-white/[0.06] px-4 py-3 flex items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div
                        className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 font-bold ${colorClass}`}
                      >
                        {isBot ? <Bot className="w-5 h-5" /> : <User className="w-5 h-5" />}
                      </div>
                      <div className="min-w-0">
                        <div className="font-bold text-sm text-white truncate flex items-center gap-1.5">
                          <span>{p.username}</span>
                          {isMe && (
                            <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-violet-500/25 text-violet-200">
                              YOU
                            </span>
                          )}
                        </div>
                        <span className="text-xs text-slate-400 block">
                          {isRoomHost ? 'Host' : isBot ? 'AI Singer' : `${p.tier.replace('_', ' ')}`}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <span
                        className={`text-xs font-bold ${
                          p.isReady ? 'text-emerald-400' : 'text-amber-400'
                        }`}
                      >
                        {p.isReady ? 'Ready' : 'Not Ready'}
                      </span>
                      {isHost && !isMe && (
                        <button
                          type="button"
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

              {/* Dashed Waiting Slot + Add AI Singer Option (Reference Image 4) */}
              {lyricsRoom.players.length < lyricsRoom.maxPlayers && (
                <div className="rounded-2xl border border-dashed border-white/[0.15] bg-[#0F0B1E]/60 py-3.5 px-4 flex items-center justify-between gap-3">
                  <span className="flex items-center gap-2.5 text-xs text-slate-400">
                    <UserPlus className="w-4 h-4 text-slate-500" />
                    <span>Waiting for player...</span>
                  </span>
                  {isHost && (
                    <button
                      type="button"
                      onClick={addGuestPlayer}
                      className="px-3 py-1.5 rounded-xl bg-violet-500/20 hover:bg-violet-500/30 border border-violet-400/35 text-violet-200 text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
                    >
                      <Bot className="w-3.5 h-3.5" />
                      <span>Add AI Singer</span>
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Game Settings Card (Reference Image 4) */}
          <div className="rounded-2xl bg-[#16102B] border border-white/[0.06] p-4 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold text-white">Game Settings</h2>
              {isHost && lyricsRoom.mode === 'PRIVATE' && (
                <button
                  type="button"
                  onClick={() => setEditingSettings((v) => !v)}
                  className="text-xs font-bold text-violet-300 hover:text-violet-200 cursor-pointer"
                >
                  {editingSettings ? 'Done' : 'Edit'}
                </button>
              )}
            </div>

            {editingSettings && isHost && lyricsRoom.mode === 'PRIVATE' ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                <div className="space-y-1">
                  <label className="text-[11px] text-slate-400 block">Category</label>
                  <select
                    value={lyricsRoom.settings.category}
                    onChange={(e) => updateSettings({ category: e.target.value as LyricsCategoryId })}
                    className="w-full rounded-xl bg-[#0B0816] border border-violet-500/30 px-3 py-2 text-xs font-bold text-white outline-none"
                  >
                    <option value="ALL_RANDOM">All Random (230+ Songs)</option>
                    {LYRICS_CATEGORIES.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-[11px] text-slate-400 block">Difficulty</label>
                  <select
                    value={lyricsRoom.settings.difficulty}
                    onChange={(e) => updateSettings({ difficulty: e.target.value as LyricsDifficultyFilter })}
                    className="w-full rounded-xl bg-[#0B0816] border border-violet-500/30 px-3 py-2 text-xs font-bold text-white outline-none"
                  >
                    <option value="ALL">Mixed (All)</option>
                    <option value="EASY">Easy</option>
                    <option value="NORMAL">Normal</option>
                    <option value="HARD">Hard</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-[11px] text-slate-400 block">Questions</label>
                  <div className="grid grid-cols-3 gap-1.5">
                    {LYRICS_QUESTION_COUNTS.map((cnt) => (
                      <button
                        key={cnt}
                        type="button"
                        onClick={() => updateSettings({ questionCount: cnt })}
                        className={`py-1.5 rounded-lg text-xs font-mono font-bold border cursor-pointer ${
                          lyricsRoom.settings.questionCount === cnt
                            ? 'bg-violet-600 text-white border-violet-400'
                            : 'bg-[#0B0816] text-slate-400 border-white/10'
                        }`}
                      >
                        {cnt}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-[11px] text-slate-400 block">Time per question</label>
                  <div className="grid grid-cols-3 gap-1.5">
                    {LYRICS_TIME_PRESETS.map((sec) => (
                      <button
                        key={sec}
                        type="button"
                        onClick={() => updateSettings({ timePerQuestionSec: sec })}
                        className={`py-1.5 rounded-lg text-xs font-mono font-bold border cursor-pointer ${
                          lyricsRoom.settings.timePerQuestionSec === sec
                            ? 'bg-violet-600 text-white border-violet-400'
                            : 'bg-[#0B0816] text-slate-400 border-white/10'
                        }`}
                      >
                        {sec} sec
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <div className="space-y-2.5 text-sm">
                <div>
                  <span className="text-xs text-slate-400 block">Category</span>
                  <span className="font-bold text-white">
                    {getLyricsCategoryLabel(lyricsRoom.settings.category)}
                  </span>
                </div>
                <div>
                  <span className="text-xs text-slate-400 block">Difficulty</span>
                  <span className="font-bold text-white">{difficultyLabel}</span>
                </div>
                <div>
                  <span className="text-xs text-slate-400 block">Questions</span>
                  <span className="font-bold text-white">{lyricsRoom.settings.questionCount}</span>
                </div>
                <div>
                  <span className="text-xs text-slate-400 block">Time per question</span>
                  <span className="font-bold text-white">{lyricsRoom.settings.timePerQuestionSec} sec</span>
                </div>
              </div>
            )}
          </div>

          {/* Primary Start / Ready Action Button (Reference Image 4) */}
          <div className="space-y-2 pt-1">
            {isHost ? (
              <button
                type="button"
                disabled={!canStart}
                onClick={startMatch}
                className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-500 hover:to-purple-500 disabled:opacity-45 disabled:cursor-not-allowed text-white font-black text-sm tracking-wide shadow-[0_10px_30px_rgba(124,58,237,0.4)] transition-all cursor-pointer"
              >
                START GAME
              </button>
            ) : (
              me && (
                <button
                  type="button"
                  onClick={() => toggleReady(!me.isReady)}
                  className={`w-full py-3.5 rounded-2xl font-black text-sm tracking-wide transition-all cursor-pointer ${
                    me.isReady
                      ? 'bg-[#1D1536] border border-white/15 text-slate-200'
                      : 'bg-gradient-to-r from-emerald-500 to-teal-400 text-slate-950'
                  }`}
                >
                  {me.isReady ? 'CANCEL READY' : 'MARK READY'}
                </button>
              )
            )}

            <p className="text-xs text-slate-400 text-center">
              {lyricsRoom.players.length < lyricsRoom.minPlayers
                ? 'Invite a friend with the code or tap Add AI Singer to start'
                : !allReady
                ? 'Waiting for all players to be ready'
                : 'All players ready — hit START GAME!'}
            </p>
          </div>
        </div>

        {/* Right Side: Open Mic Voice & Lobby Chat */}
        <div className="lg:col-span-5 space-y-4">
          <OpenMicControlBar />
          <LobbyChatBox
            messages={chatMessages}
            onSend={sendChatMessage}
            maxHeight="max-h-[460px]"
          />
        </div>
      </div>
    </div>
  );
};
