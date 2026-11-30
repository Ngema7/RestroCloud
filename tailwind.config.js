/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        navy: '#101D2E',
        teal: { DEFAULT: '#14B8A6', dark: '#0F9488', light: '#CCFBF1' },
        soft: '#F8FAFC',
        slate: { brand: '#64748B' },
        line: '#E2E8F0',
      },
      fontFamily: { sans: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'] },
      boxShadow: {
        card: '0 1px 2px rgba(16,29,46,.04), 0 8px 24px -8px rgba(16,29,46,.10)',
        lift: '0 18px 40px -12px rgba(16,29,46,.22)',
        teal: '0 10px 24px -8px rgba(20,184,166,.55)',
      },
    },
  },
  plugins: [],
};
