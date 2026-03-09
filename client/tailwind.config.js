/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        // Light theme surfaces
        surface: { DEFAULT: '#ffffff', subtle: '#f8f9fc', muted: '#f1f3f8' },
        // Text
        ink: { DEFAULT: '#0f1117', secondary: '#4b5268', muted: '#8891a8', faint: '#b8bfcf' },
        // Accent
        coral: { DEFAULT: '#ff5f6d', light: '#ff8a94', dark: '#e04455' },
        ember: { DEFAULT: '#ffc371' },
        violet: { DEFAULT: '#7c3aed', light: '#a78bfa' },
        // Legacy compat
        brand: { 400: '#ff8a94', 500: '#ff5f6d' },
        dark: {
          400: '#8891a8', 500: '#4b5268', 600: '#e2e5ef',
          700: '#e8ebf2', 800: '#f1f3f8', 900: '#f8f9fc', 950: '#ffffff',
        },
      },
      fontFamily: {
        display: ['Syne', 'sans-serif'],
        body: ['DM Sans', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
      boxShadow: {
        'card': '0 2px 8px rgba(0,0,0,0.07), 0 1px 3px rgba(0,0,0,0.05)',
        'card-hover': '0 8px 28px rgba(0,0,0,0.1), 0 3px 10px rgba(0,0,0,0.06)',
        'modal': '0 24px 64px rgba(0,0,0,0.14), 0 8px 24px rgba(0,0,0,0.08)',
      },
    },
  },
  plugins: [],
}
