import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        obsidian: '#050505',
        void: '#111114',
        ivory: '#F8E3C7',
        cream: '#FBE7CC',
        ink: '#231F20',
        crimson: '#E11D2E',
        'crimson-text': '#F87171',
        burgundy: '#7F1D1D',
        silver: '#A1A1AA',
        hairline: '#27272A',
        // Retained brand accent aliases (legacy `cyber: '#FFFFFF'` removed)
        electric: '#E11D2E',
        ember: '#991B1B',
      },
      fontFamily: {
        display: ['var(--font-space-grotesk)', 'sans-serif'],
        sans: ['var(--font-inter)', 'sans-serif'],
        mono: ['var(--font-jetbrains-mono)', 'monospace'],
      },
      backgroundImage: {
        'radial-glow':
          'radial-gradient(circle at 50% 50%, rgba(127, 29, 29, 0.28), transparent 65%)',
      },
    },
  },
  plugins: [],
};

export default config;
