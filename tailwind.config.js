/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        base: 'oklch(20% .035 245)',
        surface: 'oklch(24.5% .04 244)',
        sidebar: 'oklch(24.5% .04 244)',
        card: 'oklch(29% .045 243)',
        elevated: 'oklch(32% .05 243)',
        line: {
          DEFAULT: 'oklch(81% .075 85 / 18%)',
          soft: 'oklch(81% .075 85 / 12%)',
        },
        ink: {
          DEFAULT: 'oklch(96.5% .006 95)',
          muted: 'oklch(77% .025 240)',
          faint: 'oklch(63% .02 240)',
        },
        accent: {
          DEFAULT: 'oklch(81% .075 85)',
          hover: 'oklch(90% .07 88)',
          dim: 'oklch(66% .09 82)',
          soft: 'oklch(81% .075 85 / 12%)',
        },
        ok: { DEFAULT: '#5FA97C', soft: 'rgba(95,169,124,0.14)' },
        warn: { DEFAULT: 'oklch(81% .075 85)', soft: 'oklch(81% .075 85 / 14%)' },
        bad: { DEFAULT: '#D95C5C', soft: 'rgba(217,92,92,0.14)' },
        info: { DEFAULT: 'oklch(70% .08 230)', soft: 'oklch(70% .08 230 / 14%)' },
      },
      fontFamily: {
        display: ['"Barlow Condensed"', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        body: ['Manrope', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
