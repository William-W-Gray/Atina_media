/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        deep:    '#07080f',
        base:    '#0d0f1c',
        surface: '#111627',
        coral:  { DEFAULT: '#ff5f6d', light: '#ff8a94', dark: '#e04455' },
        ember:  { DEFAULT: '#ffc371', light: '#ffd494', dark: '#e0a055' },
        violet: { DEFAULT: '#8b5cf6', light: '#a78bfa', dark: '#6d35d9' },
        brand: { 400: '#ff8a94', 500: '#ff5f6d' },
        dark: {
          200: 'rgba(255,255,255,0.75)',
          300: 'rgba(255,255,255,0.60)',
          400: 'rgba(255,255,255,0.45)',
          500: 'rgba(255,255,255,0.30)',
          600: 'rgba(255,255,255,0.18)',
          700: 'rgba(255,255,255,0.10)',
          800: 'rgba(255,255,255,0.06)',
          900: '#0d0f1c',
          950: '#07080f',
        },
      },
      fontFamily: {
        display: ['Syne', 'sans-serif'],
        body:    ['DM Sans', 'sans-serif'],
        mono:    ['JetBrains Mono', 'monospace'],
      },
    },
  },
  plugins: [],
}
