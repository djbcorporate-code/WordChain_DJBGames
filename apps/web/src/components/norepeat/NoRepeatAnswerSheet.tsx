import {
  NOREPEAT_CATEGORIES,
  NoRepeatConcreteCategoryId,
  NoRepeatRarity,
} from '@wordchain/shared';
import {
  AlertTriangle,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  Search,
  ShieldAlert,
} from 'lucide-react';
import React, { useState } from 'react';

export interface NoRepeatReviewEntry {
  level: number;
  category: NoRepeatConcreteCategoryId;
  promptText: string;
  systemWord: string;
  systemWordRarity: NoRepeatRarity;
  playerAnswer: string | null;
  playerRarity: NoRepeatRarity | null;
  status: 'SAFE' | 'REPEATED' | 'TIMEOUT' | 'ELIMINATED';
  pointsAwarded: number;
  allValidAnswers: { word: string; rarity: NoRepeatRarity }[];
}

interface NoRepeatAnswerSheetProps {
  entries: NoRepeatReviewEntry[];
  title?: string;
}

const RARITY_STYLES: Record<NoRepeatRarity, string> = {
  COMMON: 'bg-orange-500/15 text-orange-300 border-orange-400/30',
  MEDIUM: 'bg-sky-500/15 text-sky-300 border-sky-400/30',
  RARE: 'bg-lime-500/15 text-lime-300 border-lime-400/35',
};

export const NoRepeatAnswerSheet: React.FC<NoRepeatAnswerSheetProps> = ({
  entries,
  title = 'Round-by-Round Answer Sheet',
}) => {
  const [expandedLevel, setExpandedLevel] = useState<number | null>(null);
  const [rarityFilter, setRarityFilter] = useState<'ALL' | NoRepeatRarity>('ALL');
  const [searchTerm, setSearchTerm] = useState('');

  if (entries.length === 0) return null;

  const getCategoryMeta = (catId: NoRepeatConcreteCategoryId) =>
    NOREPEAT_CATEGORIES.find((c) => c.id === catId);

  return (
    <div className="rounded-3xl obsidian-panel p-4 sm:p-6 space-y-4 w-full min-w-0">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.08] pb-3">
        <div>
          <span className="text-[10px] font-mono font-bold uppercase tracking-[0.18em] text-orange-400 block">
            Post-Run Breakdown
          </span>
          <h3 className="text-base sm:text-lg font-display font-bold text-white">{title}</h3>
        </div>
        <span className="text-[11px] font-mono text-slate-400">
          Tap any level to inspect all valid answers
        </span>
      </div>

      <div className="space-y-2.5">
        {entries.map((entry) => {
          const isOpen = expandedLevel === entry.level;
          const catMeta = getCategoryMeta(entry.category);

          const filteredAnswers = isOpen
            ? entry.allValidAnswers.filter((ans) => {
                const matchesTier = rarityFilter === 'ALL' || ans.rarity === rarityFilter;
                const matchesSearch =
                  !searchTerm.trim() ||
                  ans.word.toLowerCase().includes(searchTerm.trim().toLowerCase());
                return matchesTier && matchesSearch;
              })
            : [];

          return (
            <div
              key={`${entry.level}-${entry.promptText}`}
              className="rounded-2xl border border-white/[0.08] bg-[#060913]/90 overflow-hidden"
            >
              <button
                type="button"
                onClick={() => {
                  if (isOpen) {
                    setExpandedLevel(null);
                  } else {
                    setExpandedLevel(entry.level);
                    setRarityFilter('ALL');
                    setSearchTerm('');
                  }
                }}
                className="w-full p-3.5 sm:p-4 text-left flex items-center justify-between gap-3 hover:bg-white/[0.03] transition-colors cursor-pointer"
              >
                <div className="flex items-start gap-3 min-w-0">
                  <span
                    className={`w-8 h-8 rounded-xl font-mono font-black text-xs flex items-center justify-center shrink-0 border ${
                      entry.status === 'SAFE'
                        ? 'bg-lime-500/15 border-lime-400/35 text-lime-300'
                        : entry.status === 'REPEATED'
                        ? 'bg-rose-500/20 border-rose-400/40 text-rose-300'
                        : 'bg-amber-500/15 border-amber-400/35 text-amber-300'
                    }`}
                  >
                    L{entry.level}
                  </span>
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      {catMeta && (
                        <span className="text-[10px] font-mono uppercase text-slate-500">
                          {catMeta.emoji} {catMeta.shortLabel}
                        </span>
                      )}
                      <span className="text-xs sm:text-sm font-bold text-white leading-snug">
                        {entry.promptText}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] font-mono">
                      <span className="text-rose-300">
                        System: <strong className="text-rose-200">{entry.systemWord}</strong>
                      </span>
                      <span className="text-slate-600">·</span>
                      {entry.status === 'SAFE' ? (
                        <span className="text-lime-300 inline-flex items-center gap-1">
                          <CheckCircle2 className="w-3 h-3" />
                          You: <strong>{entry.playerAnswer}</strong> (+{entry.pointsAwarded})
                        </span>
                      ) : entry.status === 'REPEATED' ? (
                        <span className="text-rose-400 inline-flex items-center gap-1 font-bold">
                          <ShieldAlert className="w-3 h-3" />
                          Matched System (-1 Life)
                        </span>
                      ) : entry.status === 'TIMEOUT' ? (
                        <span className="text-amber-300 inline-flex items-center gap-1 font-bold">
                          <Clock className="w-3 h-3" />
                          Timed Out (-1 Life)
                        </span>
                      ) : (
                        <span className="text-slate-500 inline-flex items-center gap-1">
                          <AlertTriangle className="w-3 h-3" />
                          Spectated
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <span className="text-slate-400 shrink-0">
                  {isOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                </span>
              </button>

              {isOpen && (
                <div className="px-3.5 sm:px-4 pb-4 pt-3 border-t border-white/[0.06] bg-black/30 space-y-3">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                      {(['ALL', 'COMMON', 'MEDIUM', 'RARE'] as const).map((tier) => (
                        <button
                          key={tier}
                          type="button"
                          onClick={() => setRarityFilter(tier)}
                          className={`px-2.5 py-1 rounded-lg text-[10px] font-mono font-bold uppercase border transition-colors cursor-pointer ${
                            rarityFilter === tier
                              ? 'bg-orange-500/20 border-orange-400/50 text-orange-200'
                              : 'bg-white/[0.04] border-white/[0.08] text-slate-400 hover:text-white'
                          }`}
                        >
                          {tier === 'ALL'
                            ? `All (${entry.allValidAnswers.length})`
                            : tier}
                        </button>
                      ))}
                    </div>

                    <div className="relative w-full sm:w-48">
                      <Search className="w-3.5 h-3.5 text-slate-500 absolute left-2.5 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        placeholder="Search valid answers..."
                        className="w-full pl-8 pr-2.5 py-1.5 rounded-lg bg-[#05070E] border border-white/[0.1] text-xs text-white placeholder:text-slate-600 focus:outline-none focus:border-orange-400/60"
                      />
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-1.5 max-h-48 overflow-y-auto pr-1">
                    {filteredAnswers.map((ans) => {
                      const isSystem =
                        ans.word.toLowerCase() === entry.systemWord.toLowerCase();
                      const isYours =
                        Boolean(entry.playerAnswer) &&
                        ans.word.toLowerCase() === entry.playerAnswer!.toLowerCase();

                      return (
                        <span
                          key={`${entry.level}-${ans.word}`}
                          className={`px-2.5 py-1 rounded-lg text-[11px] font-mono border inline-flex items-center gap-1.5 ${
                            isSystem && isYours
                              ? 'bg-rose-600/35 border-rose-400 text-rose-100 font-black'
                              : isSystem
                              ? 'bg-rose-500/20 border-rose-400/60 text-rose-200 font-bold'
                              : isYours
                              ? 'bg-lime-500/20 border-lime-400/60 text-lime-200 font-bold'
                              : RARITY_STYLES[ans.rarity]
                          }`}
                        >
                          <span>{ans.word}</span>
                          {isSystem && (
                            <span className="text-[9px] uppercase px-1 rounded bg-rose-500/40 text-white">
                              SYS
                            </span>
                          )}
                          {isYours && (
                            <span className="text-[9px] uppercase px-1 rounded bg-lime-500/35 text-white">
                              YOU
                            </span>
                          )}
                        </span>
                      );
                    })}
                    {filteredAnswers.length === 0 && (
                      <span className="text-xs text-slate-500 py-2">
                        No answers match that filter.
                      </span>
                    )}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
