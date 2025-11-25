/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,jsx}",
  ],
  theme: {
    extend: {
      colors: {
        sidebar: {
          dark: '#1e1e2d',
          darker: '#151521',
          hover: '#27293d',
        },
      },
    },
  },
  plugins: [],
}

