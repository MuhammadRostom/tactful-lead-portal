/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        tactful: {
          teal:    '#1cb1bf',
          dark:    '#0c646e',
          light:   '#e8f8f9',
          mid:     '#a8dde1',
        },
      },
    },
  },
  plugins: [],
}
