/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: "#1e3a5f",
          light: "#2f5d8a",
        },
        accent: "#3b9ae1",
      },
    },
  },
  plugins: [],
};
