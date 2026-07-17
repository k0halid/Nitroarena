import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        bg: {
          DEFAULT: '#050514',
          panel: '#0b0b24',
          card: '#0e0e2d',
        },
        neon: {
          pink: '#ff2fb0',
          magenta: '#c026d3',
          blue: '#22d3ee',
          purple: '#7c3aed',
          gold: '#ffd447',
        },
      },
      fontFamily: {
        arabic: ['var(--font-arabic)', 'Tajawal', 'Cairo', 'sans-serif'],
      },
      boxShadow: {
        'neon-pink': '0 0 8px #ff2fb0, 0 0 20px #ff2fb0aa, inset 0 0 8px #ff2fb055',
        'neon-blue': '0 0 8px #22d3ee, 0 0 20px #22d3eeaa, inset 0 0 8px #22d3ee55',
        'neon-gold': '0 0 6px #ffd447, 0 0 14px #ffd44799',
      },
      backgroundImage: {
        'radial-fade': 'radial-gradient(circle at center, rgba(124,58,237,0.15), transparent 70%)',
      },
      keyframes: {
        flicker: {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '0.85' },
        },
        pulseGlow: {
          '0%, 100%': { boxShadow: '0 0 8px currentColor, 0 0 20px currentColor' },
          '50%': { boxShadow: '0 0 16px currentColor, 0 0 34px currentColor' },
        },
      },
      animation: {
        flicker: 'flicker 3s ease-in-out infinite',
        'pulse-glow': 'pulseGlow 2.5s ease-in-out infinite',
      },
    },
  },
  plugins: [],
};

export default config;
