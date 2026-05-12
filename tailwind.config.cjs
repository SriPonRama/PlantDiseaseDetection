/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: ['class', '[data-theme="dark"]'],
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#f0fdf4',
          100: '#dcfce7',
          200: '#bbf7d0',
          300: '#86efac',
          400: '#4ade80',
          500: '#22c55e',
          600: '#16a34a',
          700: '#15803d',
          800: '#166534',
          900: '#14532d',
        },
      },
      boxShadow: {
        soft: '0 20px 45px -20px rgba(22, 163, 74, 0.35)',
      },
      backgroundImage: {
        'hero-leaf':
          'radial-gradient(circle at 20% 20%, rgba(34,197,94,0.22), transparent 30%), radial-gradient(circle at 80% 0%, rgba(22,163,74,0.18), transparent 28%), linear-gradient(135deg, rgba(240,253,244,0.96), rgba(255,255,255,0.92))',
      },
    },
  },
  plugins: [],
};