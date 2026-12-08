/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        navy: {
          DEFAULT: '#091E2C',
          50: '#EEF4F7',
          100: '#D3E3EC',
          700: '#103146',
          800: '#091E2C',
          900: '#05121B',
        },
        royal: {
          DEFAULT: '#0D9488',
          50: '#F0FDFA',
          100: '#CCFBF1',
          500: '#0D9488',
          600: '#0F766E',
          700: '#115E59',
        },
        gold: {
          DEFAULT: '#E09F3E',
          50: '#FEF8EC',
          100: '#FDECC8',
          500: '#E09F3E',
          600: '#C48324',
        },
        canvas: '#F6FAFA',
        ink: '#1E293B',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
        display: ['Manrope', 'Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        soft: '0 4px 20px -2px rgba(9, 30, 44, 0.06)',
        card: '0 12px 32px -6px rgba(9, 30, 44, 0.09)',
      },
    },
  },
  plugins: [],
};
