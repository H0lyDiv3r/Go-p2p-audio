/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        'background': '#1b2636',
        'accent': '#4fc3f7',
        'accent-hover': '#6fd5fa',
      },
    },
  },
  plugins: [],
};
