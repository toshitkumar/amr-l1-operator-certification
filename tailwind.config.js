/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        go: {
          orange: '#F26522',
          'orange-hover': '#FF7838',
          'orange-light': '#FFF3EC',
          charcoal: '#141923',
          navy: '#1C2434',
          slate: '#2A3447',
          surface: '#F4F6F9',
          border: '#E2E8F0',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'Segoe UI', 'Roboto', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
