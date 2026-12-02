import {
  getLyricsCategoryLabel,
  LYRICS_CATEGORIES,
  LYRICS_QUESTION_BANK,
  LyricsCategoryId,
  LyricsDifficultyFilter,
} from '@wordchain/shared';
import { Disc3, Music, Play, Search } from 'lucide-react';
import React, { useMemo, useState } from 'react';

interface LyricsLibraryTabProps {
  onPlayCategory: (category: LyricsCategoryId, difficulty: LyricsDifficultyFilter) => void;
}

export const LyricsLibraryTab: React.FC<LyricsLibraryTabProps> = ({ onPlayCategory }) => {
  const [selectedCategory, setSelectedCategory] = useState<LyricsCategoryId>('ALL_RANDOM');
  const [difficultyFilter, setDifficultyFilter] = useState<LyricsDifficultyFilter>('ALL');
  const [search, setSearch] = useState('');

  const filteredSongs = useMemo(() => {
    const q = search.trim().toLowerCase();
    return LYRICS_QUESTION_BANK.filter((song) => {
      if (selectedCategory !== 'ALL_RANDOM' && song.category !== selectedCategory) return false;
      if (difficultyFilter !== 'ALL' && song.difficulty !== difficultyFilter) return false;
      if (
        q &&
        !song.songTitle.toLowerCase().includes(q) &&
        !song.artist.toLowerCase().includes(q) &&
        !song.eraLabel.toLowerCase().includes(q) &&
        !String(song.year).includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [selectedCategory, difficultyFilter, search]);

  return (
    <div className="space-y-5 animate-fadeIn">
      {/* Header Banner */}
      <div className="rounded-3xl bg-[#130E24] border border-violet-500/25 p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-violet-300 text-xs font-mono font-bold uppercase tracking-[0.16em]">
            <Disc3 className="w-4 h-4" />
            <span>Curated Song Catalog</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-display font-black text-white">
            {LYRICS_QUESTION_BANK.length} Iconic Tracks Ready to Play
          </h2>
          <p className="text-xs text-slate-400">
            Browse OPM 2000–2026, Air Supply, Queen, Kenny Rogers, 80s/90s Classics, Vevo &amp; 2020s viral hits. Lyrics stay spoiler-free!
          </p>
        </div>

        <button
          type="button"
          onClick={() => onPlayCategory(selectedCategory, difficultyFilter)}
          className="px-5 py-3 rounded-2xl bg-gradient-to-r from-violet-600 to-fuchsia-600 hover:from-violet-500 hover:to-fuchsia-500 text-white font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 shrink-0 shadow-[0_8px_24px_rgba(124,58,237,0.35)] cursor-pointer"
        >
          <Play className="w-3.5 h-3.5 fill-current" />
          <span>Play {getLyricsCategoryLabel(selectedCategory)}</span>
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search song title, artist, or year (e.g. Queen, BINI, 1984)..."
            className="w-full pl-10 pr-4 py-2.5 rounded-2xl bg-[#130E24] border border-white/[0.08] focus:border-violet-400 outline-none text-sm text-white placeholder:text-slate-500"
          />
        </div>

        <select
          value={difficultyFilter}
          onChange={(e) => setDifficultyFilter(e.target.value as LyricsDifficultyFilter)}
          className="px-4 py-2.5 rounded-2xl bg-[#130E24] border border-white/[0.08] focus:border-violet-400 outline-none text-xs font-bold text-slate-200"
        >
          <option value="ALL">All Difficulties</option>
          <option value="EASY">Easy</option>
          <option value="NORMAL">Normal</option>
          <option value="HARD">Hard</option>
        </select>
      </div>

      {/* Category Pills */}
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => setSelectedCategory('ALL_RANDOM')}
          className={`px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap border transition-all cursor-pointer ${
            selectedCategory === 'ALL_RANDOM'
              ? 'bg-violet-600 text-white border-violet-400'
              : 'bg-[#130E24] text-slate-300 border-white/[0.07] hover:border-violet-400/50'
          }`}
        >
          All Songs ({LYRICS_QUESTION_BANK.length})
        </button>
        {LYRICS_CATEGORIES.map((cat) => {
          const count = LYRICS_QUESTION_BANK.filter((s) => s.category === cat.id).length;
          const active = selectedCategory === cat.id;
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => setSelectedCategory(cat.id)}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap border transition-all cursor-pointer ${
                active
                  ? 'bg-violet-600 text-white border-violet-400'
                  : 'bg-[#130E24] text-slate-300 border-white/[0.07] hover:border-violet-400/50'
              }`}
            >
              {cat.shortLabel} ({count})
            </button>
          );
        })}
      </div>

      {/* Song Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 max-h-[520px] overflow-y-auto pr-1">
        {filteredSongs.map((song) => (
          <div
            key={song.id}
            className="rounded-2xl bg-[#130E24] border border-white/[0.06] hover:border-violet-400/35 px-4 py-3 flex items-center justify-between gap-3 transition-colors"
          >
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-9 h-9 rounded-xl bg-violet-500/15 border border-violet-400/25 flex items-center justify-center text-violet-300 shrink-0">
                <Music className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <div className="font-bold text-sm text-white truncate">{song.songTitle}</div>
                <div className="text-xs text-slate-400 truncate">
                  {song.artist} · {song.year}
                </div>
              </div>
            </div>
            <span
              className={`px-2 py-0.5 rounded-md text-[10px] font-mono font-bold shrink-0 ${
                song.difficulty === 'EASY'
                  ? 'bg-emerald-500/15 text-emerald-300'
                  : song.difficulty === 'HARD'
                  ? 'bg-rose-500/15 text-rose-300'
                  : 'bg-amber-500/15 text-amber-300'
              }`}
            >
              {song.difficulty}
            </span>
          </div>
        ))}
        {filteredSongs.length === 0 && (
          <div className="col-span-full py-12 text-center text-sm text-slate-400">
            No songs matched &ldquo;{search}&rdquo;. Try another artist or category.
          </div>
        )}
      </div>
    </div>
  );
};
