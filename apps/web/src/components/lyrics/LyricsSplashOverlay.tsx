import { LyricsWaveformThemeId } from '@wordchain/shared';
import { Music, Play, Swords, Trophy, Users } from 'lucide-react';
import React from 'react';
import { LyricsWaveform } from './LyricsWaveform.js';

interface LyricsSplashOverlayProps {
  theme?: LyricsWaveformThemeId;
  onEnter: () => void;
}

export const LyricsSplashOverlay: React.FC<LyricsSplashOverlayProps> = ({
  theme = 'NEON_PULSE',
  onEnter,
}) => {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#070510]/95 backdrop-blur-xl animate-fadeIn">
      <div className="relative w-full max-w-2xl rounded-[32px] bg-[#0B0816] border border-violet-500/25 shadow-[0_30px_100px_rgba(124,58,237,0.28)] overflow-hidden p-7 sm:p-10 text-center space-y-8">
        <div className="absolute -top-28 left-1/2 -translate-x-1/2 w-96 h-52 bg-violet-600/20 blur-[90px] rounded-full pointer-events-none" />
        <div className="absolute -bottom-24 left-1/4 w-72 h-40 bg-pink-500/15 blur-[90px] rounded-full pointer-events-none" />

        {/* Equalizer Waveform Hero (Reference Image 2) */}
        <div className="relative z-10 pt-2">
          <LyricsWaveform theme={theme} barCount={31} heightPx={136} animated />
        </div>

        {/* Title & Tagline */}
        <div className="relative z-10 space-y-2">
          <p className="text-lg sm:text-xl font-black tracking-[0.22em] text-white uppercase">
            GUESS THE
          </p>
          <h1 className="text-5xl sm:text-6xl font-display font-black tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-violet-300 via-purple-400 to-fuchsia-400 leading-none">
            LYRICS
          </h1>
          <p className="text-sm sm:text-base text-slate-300 pt-2">
            Know the song. Finish the line. Rule the charts.
          </p>
        </div>

        {/* CTA Button */}
        <div className="relative z-10 flex justify-center">
          <button
            onClick={onEnter}
            className="px-10 py-3.5 rounded-2xl bg-gradient-to-r from-violet-600 via-purple-600 to-fuchsia-600 hover:from-violet-500 hover:to-fuchsia-500 text-white font-black text-sm tracking-wide flex items-center gap-2.5 shadow-[0_12px_36px_rgba(124,58,237,0.45)] transition-all hover:scale-[1.02] cursor-pointer"
          >
            <Play className="w-4 h-4 fill-current" />
            <span>ENTER STUDIO</span>
          </button>
        </div>

        {/* 4-Pillar Footer Strip (Reference Image 2) */}
        <div className="relative z-10 pt-6 border-t border-white/[0.08] grid grid-cols-4 gap-3 max-w-md mx-auto">
          <div className="flex flex-col items-center gap-1.5 text-xs text-slate-300">
            <Music className="w-4 h-4 text-violet-400" />
            <span className="font-semibold">Play</span>
          </div>
          <div className="flex flex-col items-center gap-1.5 text-xs text-slate-300">
            <Swords className="w-4 h-4 text-pink-400" />
            <span className="font-semibold">Compete</span>
          </div>
          <div className="flex flex-col items-center gap-1.5 text-xs text-slate-300">
            <Trophy className="w-4 h-4 text-amber-400" />
            <span className="font-semibold">Rank Up</span>
          </div>
          <div className="flex flex-col items-center gap-1.5 text-xs text-slate-300">
            <Users className="w-4 h-4 text-cyan-400" />
            <span className="font-semibold">Challenge</span>
          </div>
        </div>
      </div>
    </div>
  );
};
