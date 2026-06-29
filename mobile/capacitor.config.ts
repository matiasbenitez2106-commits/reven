import type { CapacitorConfig } from "@capacitor/cli";

// Config de Capacitor para la app. appId/appName son PLACEHOLDER hasta definir la
// marca (ícono, splash y nombre de App Store también van después, en la Fase 5).
const config: CapacitorConfig = {
  appId: "com.apptrato.app",
  appName: "trato",
  webDir: "out", // salida de `next build` (output:"export")
  ios: {
    contentInset: "always",
  },
  plugins: {
    // Requests nativos: evita el problema de CORS al pegarle a apptrato.com desde
    // el WebView (capacitor://localhost). El fetch-shim arma la URL absoluta + Bearer.
    CapacitorHttp: { enabled: true },
  },
};

export default config;
