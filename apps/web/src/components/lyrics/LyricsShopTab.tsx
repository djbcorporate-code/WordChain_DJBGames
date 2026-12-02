import { LYRICS_SHOP_ITEMS } from '@wordchain/shared';
import { Award, Check, Coins, ShoppingBag, Sparkles } from 'lucide-react';
import React, { useState } from 'react';
import { LyricsWalletState } from '../../utils/lyricsWallet.js';
import { LyricsWaveform } from './LyricsWaveform.js';

interface LyricsShopTabProps {
  wallet: LyricsWalletState;
  onPurchaseOrEquip: (itemId: string) => { ok: boolean; error?: string };
}

export const LyricsShopTab: React.FC<LyricsShopTabProps> = ({ wallet, onPurchaseOrEquip }) => {
  const [notice, setNotice] = useState<{ text: string; isError?: boolean } | null>(null);

  const handleAction = (itemId: string, itemName: string) => {
    const res = onPurchaseOrEquip(itemId);
    if (!res.ok) {
      setNotice({ text: res.error || 'Purchase failed.', isError: true });
    } else {
      setNotice({ text: `${itemName} activated!`, isError: false });
    }
    setTimeout(() => setNotice(null), 2500);
  };

  const themes = LYRICS_SHOP_ITEMS.filter((i) => i.kind === 'THEME');
  const badges = LYRICS_SHOP_ITEMS.filter((i) => i.kind === 'BADGE');
  const hints = LYRICS_SHOP_ITEMS.filter((i) => i.kind === 'HINT_PACK');

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Wallet Banner */}
      <div className="rounded-3xl bg-gradient-to-r from-[#1A1133] via-[#150E2A] to-[#1D1236] border border-violet-500/25 p-5 sm:p-6 flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-amber-400 text-xs font-mono font-bold uppercase tracking-[0.16em]">
            <ShoppingBag className="w-4 h-4" />
            <span>Studio Shop</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-display font-black text-white">
            Customize Your Equalizer &amp; Powerups
          </h2>
          <p className="text-xs text-slate-400">
            Earn coins from every mode &amp; Daily Challenge (+200). Hints are Classic &amp; Survival only (disabled in Ranked).
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="px-4 py-2.5 rounded-2xl bg-[#0B0816] border border-amber-400/30 flex items-center gap-2">
            <Coins className="w-4 h-4 text-amber-400" />
            <span className="font-mono font-black text-base text-white">
              {wallet.coins.toLocaleString()}
            </span>
          </div>
          <div className="px-4 py-2.5 rounded-2xl bg-[#0B0816] border border-violet-400/30 flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-violet-300" />
            <span className="font-mono font-black text-sm text-violet-200">
              {wallet.hints5050} Hints
            </span>
          </div>
        </div>
      </div>

      {notice && (
        <div
          className={`rounded-2xl px-4 py-3 text-xs font-bold border ${
            notice.isError
              ? 'bg-rose-950/60 border-rose-500/40 text-rose-200'
              : 'bg-emerald-950/60 border-emerald-500/40 text-emerald-200'
          }`}
        >
          {notice.text}
        </div>
      )}

      {/* Waveform Themes */}
      <section className="space-y-3">
        <h3 className="text-sm font-mono font-bold uppercase tracking-[0.16em] text-violet-300">
          Waveform Equalizer Themes
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {themes.map((item) => {
            const owned = wallet.ownedItemIds.includes(item.id);
            const equipped = wallet.equippedTheme === item.themeId;
            return (
              <div
                key={item.id}
                className={`rounded-2xl bg-[#130E24] border p-4 flex flex-col justify-between gap-4 ${
                  equipped ? 'border-violet-400 shadow-[0_0_20px_rgba(139,92,246,0.22)]' : 'border-white/[0.07]'
                }`}
              >
                <div className="space-y-3">
                  <div className="rounded-xl bg-[#0B0816] py-3 px-2 flex justify-center border border-white/[0.05]">
                    <LyricsWaveform theme={item.themeId} barCount={15} heightPx={42} animated={equipped} />
                  </div>
                  <div>
                    <div className="font-bold text-sm text-white">{item.name}</div>
                    <p className="text-xs text-slate-400 mt-0.5">{item.description}</p>
                  </div>
                </div>

                <button
                  type="button"
                  disabled={equipped}
                  onClick={() => handleAction(item.id, item.name)}
                  className={`w-full py-2.5 rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                    equipped
                      ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 cursor-default'
                      : owned
                      ? 'bg-violet-600 hover:bg-violet-500 text-white'
                      : 'bg-[#1D1536] hover:bg-amber-400 hover:text-slate-950 text-amber-300 border border-amber-400/30'
                  }`}
                >
                  {equipped ? (
                    <>
                      <Check className="w-3.5 h-3.5" /> Equipped
                    </>
                  ) : owned ? (
                    'Equip Theme'
                  ) : (
                    <>
                      <Coins className="w-3.5 h-3.5" /> {item.priceCoins} Coins
                    </>
                  )}
                </button>
              </div>
            );
          })}
        </div>
      </section>

      {/* Lyric Badges & 50/50 Hints */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <section className="space-y-3">
          <h3 className="text-sm font-mono font-bold uppercase tracking-[0.16em] text-pink-300">
            Studio Titles &amp; Badges
          </h3>
          <div className="space-y-2.5">
            {badges.map((item) => {
              const owned = wallet.ownedItemIds.includes(item.id);
              const equipped = wallet.equippedBadge === item.badgeText;
              return (
                <div
                  key={item.id}
                  className="rounded-2xl bg-[#130E24] border border-white/[0.07] p-4 flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-10 h-10 rounded-xl bg-pink-500/15 border border-pink-400/30 flex items-center justify-center text-pink-300 shrink-0">
                      <Award className="w-5 h-5" />
                    </div>
                    <div className="min-w-0">
                      <div className="font-bold text-sm text-white truncate">{item.name}</div>
                      <p className="text-xs text-slate-400 truncate">{item.description}</p>
                    </div>
                  </div>
                  <button
                    type="button"
                    disabled={equipped}
                    onClick={() => handleAction(item.id, item.name)}
                    className={`px-3.5 py-2 rounded-xl font-bold text-xs shrink-0 flex items-center gap-1 cursor-pointer ${
                      equipped
                        ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                        : owned
                        ? 'bg-violet-600 text-white'
                        : 'bg-[#1D1536] hover:bg-amber-400 hover:text-slate-950 text-amber-300 border border-amber-400/30'
                    }`}
                  >
                    {equipped ? 'Active' : owned ? 'Equip' : `${item.priceCoins}`}
                  </button>
                </div>
              );
            })}
          </div>
        </section>

        <section className="space-y-3">
          <h3 className="text-sm font-mono font-bold uppercase tracking-[0.16em] text-amber-300">
            Classic &amp; Survival 50/50 Hints
          </h3>
          <div className="space-y-2.5">
            {hints.map((item) => (
              <div
                key={item.id}
                className="rounded-2xl bg-[#130E24] border border-white/[0.07] p-4 flex items-center justify-between gap-3"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-xl bg-amber-500/15 border border-amber-400/30 flex items-center justify-center text-amber-300 shrink-0">
                    <Sparkles className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <div className="font-bold text-sm text-white">{item.name}</div>
                    <p className="text-xs text-slate-400">{item.description}</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => handleAction(item.id, item.name)}
                  className="px-4 py-2 rounded-xl bg-amber-400/15 hover:bg-amber-400 hover:text-slate-950 border border-amber-400/35 text-amber-300 font-bold text-xs shrink-0 flex items-center gap-1 cursor-pointer transition-colors"
                >
                  <Coins className="w-3.5 h-3.5" /> {item.priceCoins}
                </button>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
};
