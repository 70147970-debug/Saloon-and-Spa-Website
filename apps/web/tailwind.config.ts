import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        ink: "#080a0f",
        champagne: "#f7f2e8",
        gold: "#d4af37",
        rose: "#d66d75",
        teal: "#2dd4bf"
      },
      boxShadow: {
        glow: "0 28px 90px rgba(212, 175, 55, 0.18)"
      }
    }
  },
  plugins: []
};

export default config;
