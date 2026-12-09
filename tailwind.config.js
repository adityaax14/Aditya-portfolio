/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        display: ['Space Grotesk', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
      colors: {
        obsidian: '#05070d',
        surface: '#0b101d',
        cyanGlow: '#22d3ee',
        violetGlow: '#818cf8',
        emeraldGlow: '#34d399',
      },
    },
  },
  plugins: [],
};
