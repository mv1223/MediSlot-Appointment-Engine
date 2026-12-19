/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif'],
        display: ['"Plus Jakarta Sans"', 'Inter', 'system-ui', 'sans-serif'],
      },
      colors: {
        clinical: {
          navy: '#0B2545',
          slate: '#133B5C',
          blue: '#0066CC',
          blueHover: '#0052A3',
          sky: '#EFF6FF',
          mint: '#059669',
          surface: '#F8FAFC',
        },
      },
    },
  },
  plugins: [],
};
