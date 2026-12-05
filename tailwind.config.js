/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        ivory: '#FAF8F3',
        beige: '#F3F0E9',
        accent: { DEFAULT: '#BF5529', dark: '#A84420' },
        ink: '#292722',
        muted: '#77736D',
        line: '#E3DED5',
      },
      fontFamily: {
        sans: ['Manrope', '"Noto Sans Devanagari"', 'Mukta', 'system-ui', 'sans-serif'],
      },
      keyframes: {
        nudge: { '0%,100%': { transform: 'translateY(0)' }, '50%': { transform: 'translateY(6px)' } },
      },
      animation: { nudge: 'nudge 2s ease-in-out infinite' },
    },
  },
  plugins: [],
}
