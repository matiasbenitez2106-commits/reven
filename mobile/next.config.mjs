import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

/** @type {import('next').NextConfig} */
const nextConfig = {
  // Bundle ESTÁTICO para el WebView de iOS (no hay server en la app).
  output: "export",
  // Sin optimización de imágenes del server (las fotos salen directo de Cloudinary).
  images: { unoptimized: true },
  // Permite importar los componentes de la web desde ../src (reuso). Webpack los
  // compila con el MISMO react/next de la app (no se duplica el runtime).
  experimental: { externalDir: true },
  webpack: (config) => {
    config.resolve.alias = {
      ...config.resolve.alias,
      // Shims: la sesión y las rutas de la app NO vienen de NextAuth / del router de
      // la web; vienen de nuestros providers/route-map. (No tocamos react/next: Next
      // ya unifica esas copias.)
      "next-auth/react": path.resolve(__dirname, "src/shims/next-auth-react.tsx"),
      "next/link$": path.resolve(__dirname, "src/shims/next-link.tsx"),
    };
    return config;
  },
};

export default nextConfig;
