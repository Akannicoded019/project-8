/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        ink: {
          50: '#f6f7f8',
          100: '#eceef1',
          200: '#d5d9e0',
          300: '#b0b8c4',
          400: '#8492a3',
          500: '#65748b',
          600: '#515d72',
          700: '#434c5d',
          800: '#3a414f',
          900: '#1a1d24',
          950: '#0f1115',
        },
        gold: {
          50: '#fbf8ef',
          100: '#f5edd0',
          200: '#ebd99d',
          300: '#e0c46a',
          400: '#d4af37',
          500: '#c49a2a',
          600: '#a87d20',
          700: '#85611d',
          800: '#6f4f1f',
          900: '#5e421f',
        },
      },
      fontFamily: {
        serif: ['"Playfair Display"', 'Georgia', 'serif'],
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      animation: {
        'fade-in': 'fadeIn 0.6s ease-out',
        'fade-up': 'fadeUp 0.6s ease-out',
        'slide-in': 'slideIn 0.4s ease-out',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        fadeUp: {
          '0%': { opacity: '0', transform: 'translateY(20px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        slideIn: {
          '0%': { transform: 'translateX(-100%)' },
          '100%': { transform: 'translateX(0)' },
        },
      },
    },
  },
  plugins: [],
};
