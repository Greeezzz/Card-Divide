/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        bg: '#F4F2EF',
        ink: '#1A1A1A',
        burgundy: '#7A1B30',
        cream: '#FFF0B8',
      },
      boxShadow: {
        brut: '4px 4px 0 0 #7A1B30',
        'brut-sm': '3px 3px 0 0 #7A1B30',
        'brut-ink': '4px 4px 0 0 #1A1A1A',
      },
      fontFamily: {
        display: ['"Plus Jakarta Sans"', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
    },
  },
  plugins: [],
}
