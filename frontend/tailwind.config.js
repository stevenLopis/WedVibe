/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        burgundy: {
          DEFAULT: '#7B1E3A',
          dark: '#5E152B',
          light: '#9B2C4D',
        },
        blush: {
          DEFAULT: '#FDF2F5',
          soft: '#F9E4EB',
          border: '#F2CED9',
        },
        ivory: {
          DEFAULT: '#FFFDF9',
          warm: '#FAF6F0',
        },
        champagne: {
          DEFAULT: '#C89B3C',
          light: '#E5C16C',
          soft: '#FBF5E6',
        },
        charcoal: {
          DEFAULT: '#231F20',
          muted: '#6B6266',
        },
      },
      fontFamily: {
        serif: ['"Playfair Display"', 'Georgia', 'serif'],
        sans: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        card: '0 10px 30px -10px rgba(123, 30, 58, 0.10)',
        elegant: '0 20px 45px -15px rgba(35, 31, 32, 0.12)',
      },
    },
  },
  plugins: [],
};
