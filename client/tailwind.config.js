/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        np: {
          yellow: '#FFD400',
          'yellow-deep': '#E5BE00',
          black: '#000000',
          charcoal: '#212529',
          ink: '#2B2F33',
          muted: '#5F6368',
          subtle: '#7D786D',
          ivory: '#FAF8F4',
          beige: '#F1ECE2',
          sand: '#E6DFD1',
          rule: '#D8D0C0',
          paper: '#FFFFFF'
        }
      },
      fontFamily: {
        serif: ['Newsreader', 'Georgia', 'Cambria', 'serif'],
        sans: ['"Plus Jakarta Sans"', 'Inter', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace']
      },
      boxShadow: {
        paper: '0 1px 2px rgba(0, 0, 0, 0.04), 0 12px 32px -16px rgba(33, 37, 41, 0.14)',
        editorial: '0 24px 60px -28px rgba(0, 0, 0, 0.18)'
      }
    }
  },
  plugins: []
};
