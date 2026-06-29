import type { Config } from "tailwindcss";

// Mismos tokens de marca que la web (espejo de ../tailwind.config.ts). Se mantiene
// acá self-contained; el `content` incluye ../src/components para estilar los
// componentes que se reusan en la Fase 4.
const config: Config = {
  darkMode: "media",
  content: [
    "./app/**/*.{ts,tsx}",
    "./src/**/*.{ts,tsx}",
    "../src/components/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          50: "#f4f6f1",
          100: "#e6ebdf",
          200: "#ccd6c0",
          300: "#abba9a",
          400: "#899a74",
          500: "#6f7f5a",
          600: "#66785b",
          700: "#515e48",
          800: "#3e4838",
          900: "#2e312a",
        },
        accent: {
          50: "#fbf1e9",
          100: "#f1d9c4",
          200: "#e3b896",
          300: "#d4976a",
          400: "#c47e49",
          500: "#b66b3c",
          600: "#9c5832",
          700: "#7c4528",
          800: "#5e3520",
          900: "#412517",
        },
        cream: "#f2f1ec",
        surface: "#fbfaf7",
        "surface-hover": "#ebe5d4",
        "surface-sunken": "#ece7da",
        line: "#e5e3dc",
        ink: "#2e312a",
      },
      fontFamily: {
        sans: ["var(--font-inter)", "system-ui", "sans-serif"],
        display: ["var(--font-display)", "var(--font-inter)", "system-ui", "sans-serif"],
      },
    },
  },
  plugins: [],
};

export default config;
