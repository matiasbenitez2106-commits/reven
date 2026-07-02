import type { Config } from "tailwindcss";

const config: Config = {
  // Modo oscuro automático según la preferencia del sistema operativo.
  darkMode: "media",
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        // Marca "Curado salvia": verde salvia (apagado, vintage). brand-600 = primario.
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
        // Acento óxido / terracota apagada.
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
        // Modo claro (paleta neutro cálido, sistematizada). El modo oscuro NO usa
        // estos tokens: va por las variantes dark:bg-stone-* / dark:border-stone-*.
        cream: "#f2f1ec", // fondo de página
        surface: "#fbfaf7", // superficie elevada (tarjetas, paneles, navbar, footer, chips, modales)
        "surface-hover": "#ebe5d4", // hover cálido de superficies (botones, filas, links)
        "surface-sunken": "#ece7da", // fondo hundido cálido (placeholders, skeletons, badges, cajas, input deshabilitado)
        line: "#e5e3dc", // borde sutil que separa superficies (utilidad border-line)
        ink: "#2e312a", // tinta (texto)

        // ── Rediseño scrapbook v3 ─────────────────────────────────────────
        // Tokens como variables CSS (definidas en globals.css, claro + oscuro
        // automático vía prefers-color-scheme). Un solo nombre sirve para los
        // dos modos: bg-papel ya es oscuro en oscuro, sin variantes dark:.
        papel: "var(--papel)",
        superficie: { DEFAULT: "var(--superficie)", 2: "var(--superficie-2)" },
        tinta: { DEFAULT: "var(--tinta)", 2: "var(--tinta-2)", 3: "var(--tinta-3)" },
        linea: { DEFAULT: "var(--linea)", fuerte: "var(--linea-fuerte)" },
        verde: {
          DEFAULT: "var(--verde)",
          profundo: "var(--verde-profundo)",
          texto: "var(--verde-texto)",
          tinte: "var(--verde-tinte)",
        },
        oxido: {
          DEFAULT: "var(--oxido)",
          texto: "var(--oxido-texto)",
          tinte: "var(--oxido-tinte)",
        },
        recorte: "var(--blanco-recorte)", // cartulina de polaroids/stickers
        kraft: { DEFAULT: "var(--kraft)", tinta: "var(--tinta-kraft)" },
      },
      fontFamily: {
        sans: ["var(--font-inter)", "system-ui", "sans-serif"],
        // Display del rediseño = Inter peso 900 (usar con font-black). Ya no
        // apunta a Bricolage (--font-display), pendiente de baja.
        display: ["var(--font-inter)", "system-ui", "sans-serif"],
        serif: ["var(--font-instrument)", "Georgia", "serif"], // solo italic, 1-2 palabras
        etiqueta: ["var(--font-archivo-narrow)", "Arial Narrow", "sans-serif"], // datos, precios, rótulos
      },
      borderRadius: {
        s: "var(--radio-s)", // 3px — fotos recortadas, etiquetas
        m: "var(--radio-m)", // 6px — tarjetas, inputs
        pastilla: "var(--radio-pastilla)", // botones, chips, stickers
      },
      boxShadow: {
        tarjeta: "var(--sombra-tarjeta)",
        "tarjeta-hover": "var(--sombra-tarjeta-hover)",
        recorte: "var(--sombra-recorte)",
        sticker: "var(--sombra-sticker)",
        flotante: "var(--sombra-flotante)",
      },
      letterSpacing: {
        display: "var(--tracking-display)", // -0.045em
        etiqueta: "var(--tracking-etiqueta)", // 0.07em
      },
    },
  },
  plugins: [],
};

export default config;
