import { ImageResponse } from "next/og";

// Logo de marca como PNG descargable — el wordmark "trato" con la o-check.
// /brand/logo → clic derecho → "Guardar". Variantes por query:
// ?bg=light (def.) | dark | transparent. El símbolo solo (la o-check) está en
// /icons/512. Tipografía: Arimo 700 (métricamente compatible con la Helvetica
// Neue del logo vivo; ya NO usa Bricolage).
export const runtime = "edge";

const SALVIA = "#66785B";
const CREMA = "#F4F1EA";
const TINTA = "#2E312A";
const SURFACE = "#FCFAF5";
const DARK = "#1C1917";
const WHITE = "#FAF7F2";

// Font del wordmark: Arimo 700 (compatible con Helvetica/Arial) desde un CDN
// estable. Reemplaza a Bricolage — la marca ya no usa esa tipografía.
const FONT_URL =
  "https://cdn.jsdelivr.net/fontsource/fonts/arimo@latest/latin-700-normal.ttf";

export async function GET(request: Request) {
  const theme = new URL(request.url).searchParams.get("bg") || "light";
  // En oscuro/transparente el wordmark va en blanco; en claro, en tinta.
  const textColor = theme === "light" ? TINTA : WHITE;
  const background =
    theme === "dark" ? DARK : theme === "transparent" ? "transparent" : SURFACE;

  let fonts: { name: string; data: ArrayBuffer; weight: 700; style: "normal" }[] = [];
  try {
    const data = await fetch(FONT_URL).then((r) => r.arrayBuffer());
    fonts = [{ name: "Arimo", data, weight: 700, style: "normal" }];
  } catch {
    fonts = []; // fallback a la tipografía por defecto si el CDN falla
  }

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background,
          fontFamily: "Arimo",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", color: textColor }}>
          <div style={{ fontSize: 180, fontWeight: 700, letterSpacing: -7, display: "flex" }}>
            trat
          </div>
          <div
            style={{
              width: 150,
              height: 150,
              borderRadius: 9999,
              background: SALVIA,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              marginLeft: 4,
              marginTop: 22,
            }}
          >
            <svg width="84" height="84" viewBox="0 0 24 24" fill="none">
              <path
                d="M5 12.5L10 17.5L19 7.5"
                stroke={CREMA}
                strokeWidth="3.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>
        </div>
      </div>
    ),
    { width: 900, height: 380, fonts }
  );
}
