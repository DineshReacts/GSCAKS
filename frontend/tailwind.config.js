/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        cream: {
          50: '#FFFDF9',
          100: '#FBF5EC',
          200: '#F4E8D6',
        },
        blush: {
          50: '#FFF3F6',
          100: '#FCE4EA',
          200: '#F6CAD5',
          400: '#E594A8',
        },
        choco: {
          900: '#2E1A12',
          800: '#42261B',
          700: '#5C3829',
          500: '#845947',
        },
        gold: {
          400: '#D4AF6A',
          500: '#C59A4B',
          600: '#A67C32',
        },
      },
      fontFamily: {
        display: ['"Playfair Display"', 'Georgia', 'serif'],
        sans: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        soft: '0 10px 30px -10px rgba(66, 38, 27, 0.12)',
        card: '0 4px 20px -6px rgba(66, 38, 27, 0.08)',
      },
    },
  },
  plugins: [],
};
