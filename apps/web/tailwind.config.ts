import type { Config } from 'tailwindcss';

export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}', '../../packages/shared/src/types/norepeat.types.ts'],
  theme: {
    extend: {
      colors: {
        canvas: '#05070E',
        surface: '#0A0E1A',
        card: '#0F1526',
        cardHover: '#161F36',
        obsidian: {
          950: '#04060C',
          900: '#070B16',
          850: '#0B1020',
          800: '#11182D',
        },
        gold: {
          300: '#FDE68A',
          400: '#F5C451',
          500: '#EAB308',
          600: '#CA8A04',
        },
        accent: {
          primary: '#7C3AED',
          secondary: '#F5C451',
          cyan: '#22D3EE',
          glow: 'rgba(124, 58, 237, 0.28)',
        },
        state: {
          success: '#10B981',
          danger: '#F43F5E',
          warning: '#F59E0B',
        },
      },
      fontFamily: {
        display: ['Space Grotesk', 'Plus Jakarta Sans', 'system-ui', 'sans-serif'],
        sans: ['Plus Jakarta Sans', 'Inter', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
      boxShadow: {
        glow: '0 0 30px -6px rgba(124, 58, 237, 0.42)',
        glowGold: '0 0 28px -6px rgba(245, 196, 81, 0.35)',
        glowEmerald: '0 0 26px -6px rgba(16, 185, 129, 0.4)',
        glowRose: '0 0 26px -6px rgba(244, 63, 94, 0.4)',
        obsidian: '0 24px 60px -20px rgba(0, 0, 0, 0.78), inset 0 1px 0 0 rgba(255, 255, 255, 0.06)',
      },
    },
  },
  plugins: [],
} satisfies Config;
