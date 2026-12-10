/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#101b33",
        sky: "#176b87",
        mist: "#f4f7fa",
        mint: "#8ee5cf",
      },
      boxShadow: {
        card: "0 18px 50px rgba(17, 34, 58, 0.08)",
      },
    },
  },
  plugins: [],
};
