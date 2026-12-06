import {
  NOREPEAT_CATEGORIES,
  NoRepeatCategoryId,
} from '@wordchain/shared';
import {
  Bot,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  Crown,
  Heart,
  LogOut,
  Play,
  Send,
  Settings2,
  Share2,
  ShieldAlert,
  UserPlus,
  UserX,
  Users,
} from 'lucide-react';
import React, { useEffect, useRef, useState } from 'react';
import { useAuth } from '../../context/AuthContext.js';
import { useNoRepeatGame } from '../../context/NoRepeatGameContext.js';
import { OpenMicControlBar } from '../voice/OpenMicControlBar.js';

export const NoRepeatLobbyRoomView: React.FC = () => {
  const { user } = useAuth();
  const {
    noRepeatRoom,
    error,
    clearError,
    leaveRoom,
    toggleReady,
    addGuestPlayer,
    startMatch,
    kickPlayer,
    sendChatMessage,
    updateSettings,
  } = useNoRepeatGame();

  const [copiedCode, setCopiedCode] = useState(false);
  const [copiedInvite, setCopiedInvite] = useState(false);
  const [chatInput, setChatInput] = useState('');
  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [noRepeatRoom?.chatHistory?.length]);

  if (!noRepeatRoom || !user) return null;

  const isHost = noRepeatRoom.hostUserId === user.id;
  const isPrivate = noRepeatRoom.mode === 'PRIVATE';
  const myPlayer = noRepeatRoom.players.find((p) => p.userId === user.id);
  const allReady = noRepeatRoom.players.every((p) => p.isReady);
  const hasMinPlayers = noRepeatRoom.players.length >= noRepeatRoom.minPlayers;
  const canStart = isHost && hasMinPlayers && allReady && noRepeatRoom.status === 'WAITING';

  const handleCopyCode = () => {
    navigator.clipboard?.writeText(noRepeatRoom.roomCode).catch(() => {});
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 1800);
  };

  const handleShareInvite = async () => {
    const text = `Join my "Do Not Repeat The Same Word As Mine" room on DJB Arcade! Room Code: ${noRepeatRoom.roomCode}`;
    if (typeof navigator.share === 'function') {
      try {
        await navigator.share({ title: 'Do Not Repeat — Private Room', text });
        return;
      } catch {
        // fall back to clipboard
      }
    }
    navigator.clipboard?.writeText(text).catch(() => {});
    setCopiedInvite(true);
    setTimeout(() => setCopiedInvite(false), 1800);
  };

  const handleSendChat = (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim()) return;
    sendChatMessage(chatInput);
    setChatInput('');
  };

  return (
    <div className="w-full min-w-0 max-w-6xl mx-auto px-3 sm:px-6 py-4 sm:py-6 space-y-4 sm:space-y-5 animate-fadeIn pb-6">
      {/* Header Card */}
      <header className="rounded-3xl obsidian-panel overflow-hidden">
        <div className="h-[2px] w-full bg-gradient-to-r from-orange-400 via-rose-500 to-lime-400" />
        <div className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3.5">
          <div className="flex flex-wrap items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={handleCopyCode}
              className="group px-3.5 py-2 rounded-xl border border-orange-400/40 bg-orange-500/10 hover:bg-orange-500/20 transition-all flex items-center gap-2.5 cursor-pointer"
            >
              <span className="text-[10px] font-mono font-black uppercase tracking-[0.2em] text-orange-300">
                CODE
              </span>
              <span className="font-mono text-lg font-black tracking-[0.2em] text-white">
                {noRepeatRoom.roomCode}
              </span>
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-black/35 text-[10px] font-bold text-orange-200">
                {copiedCode ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-lime-400" />
                    <span className="text-lime-300">Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>Copy</span>
                  </>
                )}
              </span>
            </button>

            <div className="min-w-0">
              <span className="text-[11px] font-mono font-black uppercase tracking-[0.16em] text-orange-400 block">
                Do Not Repeat · Private Lounge
              </span>
              <span className="text-xs text-slate-400">
                {noRepeatRoom.players.length}/{noRepeatRoom.maxPlayers} Players · Min{' '}
                {noRepeatRoom.minPlayers} · Last One Standing
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {isPrivate && (
              <button
                type="button"
                onClick={handleShareInvite}
                className="flex-1 sm:flex-initial px-3.5 py-2.5 rounded-xl border border-white/15 bg-white/[0.05] hover:bg-white/[0.1] text-xs font-bold text-slate-200 hover:text-white inline-flex items-center justify-center gap-1.5 cursor-pointer"
              >
                {copiedInvite ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-lime-400" />
                    <span className="text-lime-300">Invite Copied!</span>
                  </>
                ) : (
                  <>
                    <Share2 className="w-3.5 h-3.5 text-orange-400" />
                    <span>Share Invite</span>
                  </>
                )}
              </button>
            )}

            <button
              type="button"
              onClick={leaveRoom}
              className="px-3.5 py-2.5 rounded-xl border border-white/10 bg-black/40 hover:bg-rose-500/15 hover:border-rose-500/40 text-xs font-bold text-slate-400 hover:text-rose-300 inline-flex items-center gap-1.5 cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Leave</span>
            </button>
          </div>
        </div>
      </header>

      <OpenMicControlBar compact={true} />

      {error && (
        <div className="rounded-xl border border-rose-500/40 bg-rose-950/50 px-4 py-2.5 flex items-center justify-between text-xs text-rose-200">
          <span className="flex items-center gap-2">
            <ShieldAlert className="w-4 h-4 text-rose-400 shrink-0" />
            {error}
          </span>
          <button onClick={clearError} className="font-bold underline cursor-pointer ml-3">
            Close
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* LEFT: Players + Host Rules (7 cols) */}
        <div className="lg:col-span-7 space-y-5 min-w-0">
          {/* Seated Players */}
          <section className="rounded-3xl obsidian-panel p-4 sm:p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-xs font-mono font-black uppercase tracking-[0.18em] text-white flex items-center gap-2">
                <Users className="w-4 h-4 text-orange-400" />
                Seated Players ({noRepeatRoom.players.length}/{noRepeatRoom.maxPlayers})
              </h3>
              {isHost && noRepeatRoom.players.length < noRepeatRoom.maxPlayers && (
                <button
                  type="button"
                  onClick={addGuestPlayer}
                  className="px-3 py-1.5 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] border border-white/[0.1] text-[11px] font-bold text-slate-200 inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <UserPlus className="w-3.5 h-3.5 text-orange-400" />
                  <span>Add AI Bot</span>
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {noRepeatRoom.players.map((p) => {
                const isSelf = p.userId === user.id;
                const isRoomHost = p.userId === noRepeatRoom.hostUserId;
                const isBot = p.userId.startsWith('guest-bot-');

                return (
                  <div
                    key={p.userId}
                    className={`flex items-center justify-between gap-2 p-3 rounded-2xl border ${
                      p.isReady
                        ? 'border-white/15 bg-white/[0.04]'
                        : 'border-white/[0.08] bg-black/30'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5 text-sm font-bold text-white truncate">
                        {isBot && <Bot className="w-3.5 h-3.5 text-cyan-300 shrink-0" />}
                        <span className="truncate">{p.username}</span>
                        {isSelf && (
                          <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-orange-500/20 text-orange-200 uppercase">
                            You
                          </span>
                        )}
                        {isRoomHost && <Crown className="w-3.5 h-3.5 text-amber-400 shrink-0" />}
                      </div>
                      <span
                        className={`text-[11px] font-mono ${
                          p.isReady ? 'text-lime-400 font-bold' : 'text-amber-300/80'
                        }`}
                      >
                        {p.isReady ? '● Ready' : '○ Waiting'}
                      </span>
                    </div>

                    {isHost && !isSelf && isPrivate && (
                      <button
                        type="button"
                        onClick={() => kickPlayer(p.userId)}
                        title={`Kick ${p.username}`}
                        className="p-2 rounded-lg text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 cursor-pointer shrink-0"
                      >
                        <UserX className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </section>

          {/* Match Rules */}
          <section className="rounded-3xl obsidian-panel p-4 sm:p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-mono font-black uppercase tracking-[0.18em] text-white flex items-center gap-2">
                <Settings2 className="w-4 h-4 text-orange-400" />
                {isHost ? 'Host Match Rules' : 'Active Room Rules'}
              </h3>
              <span className="text-[11px] text-slate-400">
                {isHost ? 'Live settings' : 'Controlled by Host'}
              </span>
            </div>

            {isHost ? (
              <div className="space-y-4">
                {/* Category Filter */}
                <div>
                  <label className="block text-[10px] font-mono font-bold uppercase tracking-wider text-slate-400 mb-2">
                    Hint Category Pack
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    <button
                      type="button"
                      onClick={() => updateSettings({ category: 'ALL' })}
                      className={`px-3 py-2 rounded-xl border text-xs font-bold text-left flex items-center gap-2 cursor-pointer ${
                        noRepeatRoom.settings.category === 'ALL'
                          ? 'border-orange-400 bg-orange-500/20 text-white'
                          : 'border-white/10 bg-white/[0.03] text-slate-400 hover:text-white'
                      }`}
                    >
                      <span>🎲</span>
                      <span className="truncate">All Mixed</span>
                    </button>
                    {NOREPEAT_CATEGORIES.map((cat) => (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() => updateSettings({ category: cat.id as NoRepeatCategoryId })}
                        className={`px-3 py-2 rounded-xl border text-xs font-bold text-left flex items-center gap-2 cursor-pointer ${
                          noRepeatRoom.settings.category === cat.id
                            ? 'border-orange-400 bg-orange-500/20 text-white'
                            : 'border-white/10 bg-white/[0.03] text-slate-400 hover:text-white'
                        }`}
                      >
                        <span>{cat.emoji}</span>
                        <span className="truncate">{cat.shortLabel}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Starting Clock & Lives */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="flex items-center gap-1.5 text-[10px] font-mono font-bold uppercase tracking-wider text-slate-400 mb-2">
                      <Clock className="w-3.5 h-3.5 text-orange-400" />
                      Level 1 Clock (−1s/lvl → 5s floor)
                    </label>
                    <div className="grid grid-cols-3 gap-2">
                      {[12, 15, 20].map((sec) => (
                        <button
                          key={sec}
                          type="button"
                          onClick={() => updateSettings({ initialTimerSec: sec })}
                          className={`py-2 rounded-xl border text-xs font-mono font-black cursor-pointer ${
                            noRepeatRoom.settings.initialTimerSec === sec
                              ? 'border-orange-400 bg-orange-500/20 text-orange-200'
                              : 'border-white/10 bg-white/[0.03] text-slate-400 hover:text-white'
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
                    <div className="grid grid-cols-3 gap-2">
                      {[2, 3, 5].map((cnt) => (
                        <button
                          key={cnt}
                          type="button"
                          onClick={() => updateSettings({ startingLives: cnt })}
                          className={`py-2 rounded-xl border text-xs font-mono font-black cursor-pointer ${
                            noRepeatRoom.settings.startingLives === cnt
                              ? 'border-rose-400 bg-rose-500/20 text-rose-200'
                              : 'border-white/10 bg-white/[0.03] text-slate-400 hover:text-white'
                          }`}
                        >
                          {cnt} ❤️
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-3 gap-2.5">
                <div className="obsidian-inset rounded-xl p-3">
                  <span className="text-[10px] font-mono uppercase text-slate-500 block">
                    Category
                  </span>
                  <span className="text-xs font-bold text-white mt-0.5 block truncate">
                    {noRepeatRoom.settings.category === 'ALL'
                      ? '🎲 All Mixed'
                      : NOREPEAT_CATEGORIES.find((c) => c.id === noRepeatRoom.settings.category)
                          ?.shortLabel || noRepeatRoom.settings.category}
                  </span>
                </div>
                <div className="obsidian-inset rounded-xl p-3">
                  <span className="text-[10px] font-mono uppercase text-slate-500 block">
                    Clock Curve
                  </span>
                  <span className="text-xs font-mono font-bold text-orange-300 mt-0.5 block">
                    {noRepeatRoom.settings.initialTimerSec}s → {noRepeatRoom.settings.minTimerSec}s
                  </span>
                </div>
                <div className="obsidian-inset rounded-xl p-3">
                  <span className="text-[10px] font-mono uppercase text-slate-500 block">
                    Lives
                  </span>
                  <span className="text-xs font-mono font-bold text-rose-300 mt-0.5 block">
                    {noRepeatRoom.settings.startingLives} Hearts
                  </span>
                </div>
              </div>
            )}
          </section>
        </div>

        {/* RIGHT: Lobby Chat (5 cols) */}
        <aside className="lg:col-span-5 rounded-3xl obsidian-panel flex flex-col h-[360px] lg:h-[430px] min-w-0">
          <div className="px-4 py-3 border-b border-white/[0.08] flex items-center justify-between">
            <span className="text-xs font-mono font-black uppercase tracking-[0.16em] text-slate-300">
              Lobby Chat
            </span>
          </div>

          <div className="flex-1 overflow-y-auto p-3.5 space-y-2 text-xs">
            {noRepeatRoom.chatHistory.map((msg) => (
              <div
                key={msg.id}
                className={
                  msg.isSystem
                    ? 'text-center text-[11px] text-orange-300/80 bg-orange-500/10 border border-orange-400/20 rounded-lg py-1 px-2.5'
                    : 'flex flex-col'
                }
              >
                {!msg.isSystem && (
                  <span className="text-[10px] font-mono font-bold text-slate-400">
                    {msg.username}
                  </span>
                )}
                <span className={msg.isSystem ? '' : 'text-slate-200 break-words'}>
                  {msg.text}
                </span>
              </div>
            ))}
            <div ref={chatEndRef} />
          </div>

          <form onSubmit={handleSendChat} className="p-3 border-t border-white/[0.08] flex gap-2">
            <input
              type="text"
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              placeholder="Say something to the lobby..."
              className="flex-1 min-w-0 px-3 py-2 rounded-xl border border-white/10 bg-black/50 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-orange-400"
            />
            <button
              type="submit"
              className="px-3.5 py-2 rounded-xl bg-orange-500 hover:bg-orange-400 text-slate-950 font-bold transition-colors cursor-pointer"
              aria-label="Send message"
            >
              <Send className="w-3.5 h-3.5" />
            </button>
          </form>
        </aside>
      </div>

      {/* Sticky Bottom Command Dock */}
      <div className="sticky bottom-3 z-30 rounded-2xl border border-white/15 bg-[#0c101b]/95 backdrop-blur-xl p-3.5 sm:px-5 sm:py-4 shadow-[0_-10px_40px_rgba(0,0,0,0.65)] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="text-xs text-slate-300">
          {!hasMinPlayers ? (
            <span className="text-amber-300 font-semibold">
              Need at least {noRepeatRoom.minPlayers} players (invite friends or add an AI Bot).
            </span>
          ) : !allReady ? (
            <span>Waiting for all seated players to tap Ready...</span>
          ) : isHost ? (
            <span className="text-lime-300 font-semibold">
              All players Ready — launch when you&apos;re set!
            </span>
          ) : (
            <span className="text-lime-300 font-semibold">
              All Ready — waiting for Host to start...
            </span>
          )}
        </div>

        <div className="flex items-center gap-2.5 w-full sm:w-auto shrink-0">
          {isHost ? (
            <button
              type="button"
              onClick={startMatch}
              disabled={!canStart}
              className={`flex-1 sm:flex-initial min-h-[46px] px-7 py-3 rounded-xl font-black uppercase tracking-[0.18em] text-xs inline-flex items-center justify-center gap-2 transition-all ${
                canStart
                  ? 'bg-gradient-to-r from-orange-500 to-rose-500 hover:from-orange-400 hover:to-rose-400 text-slate-950 shadow-lg shadow-orange-500/25 cursor-pointer'
                  : 'bg-slate-800 text-slate-500 cursor-not-allowed'
              }`}
            >
              <Play className="w-4 h-4 fill-current" />
              <span>Start Match</span>
            </button>
          ) : (
            myPlayer && (
              <button
                type="button"
                onClick={() => toggleReady(!myPlayer.isReady)}
                className={`flex-1 sm:flex-initial min-h-[46px] px-8 py-3 rounded-xl font-black uppercase tracking-[0.18em] text-xs border inline-flex items-center justify-center gap-2 cursor-pointer ${
                  myPlayer.isReady
                    ? 'border-lime-400/50 bg-lime-500/20 text-lime-200'
                    : 'border-orange-400 bg-gradient-to-r from-orange-500 to-rose-500 text-slate-950'
                }`}
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>{myPlayer.isReady ? '✓ Ready (Tap to Cancel)' : 'Ready Up'}</span>
              </button>
            )
          )}
        </div>
      </div>
    </div>
  );
};
