/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        bg: '#F6F5F1',
        card: '#FFFFFF',
        surface: '#ECEAE3',
        dark: '#141816',
        forest: '#163D31',
        primary: '#1B4D3E',
        primaryHover: '#23624F',
        softGreen: '#E7EFEA',
        lime: '#D4E768',
        muted: '#616661',
        border: '#E2E0D8',
        warn: '#D97706',
        danger: '#C83E3B'
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'monospace']
      }
    }
  },
  plugins: []
}
