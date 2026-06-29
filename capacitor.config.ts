import type { CapacitorConfig } from "@capacitor/cli";

// Setup MÍNIMO de Capacitor (rama feature/ios-capacitor). NO toca la app web:
// Next sigue corriendo en SSR en apptrato.com. Esto es solo el "harness" nativo.
//
// webDir = carpeta con el frontend EMPAQUETADO (HTML/JS/CSS estáticos) que el
// WebView de iOS carga localmente. HOY ESA CARPETA NO EXISTE: definir cómo se
// genera ese bundle es la decisión de approach del assessment (ver IOS-ASSESSMENT.md).
// Por eso queda como placeholder "www" — se ajusta al elegir el approach.
const config: CapacitorConfig = {
  appId: "com.apptrato.app",
  appName: "trato",
  webDir: "www",
  ios: {
    // La barra de estado no se superpone al contenido.
    contentInset: "always",
  },
};

export default config;
