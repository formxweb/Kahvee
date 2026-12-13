/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.html', './src/**/*.js', './scripts/**/*.js'],
  theme: {
    extend: {
      colors: {
        forest: { DEFAULT: '#133022', light: '#1C4431', dark: '#0B1D14' },
        cream: { DEFAULT: '#F5F0E6', light: '#FAF7F2', dark: '#EAE1D0' },
        gold: { DEFAULT: '#C5A059', light: '#D8B979', dark: '#8F6F2E' },
        espresso: { DEFAULT: '#241A15', light: '#3B2C24' },
        iznik: { blue: '#1B4988', red: '#B8332A' }
      },
      fontFamily: {
        serif: ['"Cormorant Garamond"', 'Georgia', 'serif'],
        sans: ['"Plus Jakarta Sans Variable"', 'system-ui', 'sans-serif']
      },
      boxShadow: {
        luxury: '0 20px 50px -12px rgba(19, 48, 34, 0.12)',
        card: '0 10px 30px -5px rgba(36, 26, 21, 0.06)',
        'gold-glow': '0 0 25px rgba(197, 160, 89, 0.25)'
      }
    }
  },
  plugins: []
};
