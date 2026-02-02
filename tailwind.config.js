/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        display: ['"Bebas Neue"', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        sans: ['"DM Sans"', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      colors: {
        field: {
          DEFAULT: '#2d5016',
          dark: '#1e3510',
          line: '#e8e6d9',
          hash: 'rgba(232, 230, 217, 0.6)',
        },
      },
    },
  },
  plugins: [],
}
