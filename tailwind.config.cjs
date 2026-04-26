/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './index.html',
    './src/**/*.js',
    './src/**/*.jsx',
    './src/**/*.ts',
    './src/**/*.tsx',
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Assistant', 'sans-serif'],
      },
      colors: {
        bg: '#F9FAFB',
        surface: '#FFFFFF',
        primary: '#E19999',
        secondary: '#B8C5B0',
        charcoal: '#1F2937',
        subtext: '#9CA3AF',
        border: '#E5E7EB',
      },
      borderRadius: {
        '3xl': '24px',
      },
      boxShadow: {
        card: '0 10px 25px -5px rgba(0, 0, 0, 0.06)',
      },
    },
  },
  plugins: [],
}
