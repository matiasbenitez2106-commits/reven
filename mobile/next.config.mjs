import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

/** @type {import('next').NextConfig} */
const nextConfig = {
  // Bundle ESTÁTICO para el WebView de iOS (no hay server en la app).
  output: "export",
  // Sin optimización de imágenes del server (las fotos salen directo de Cloudinary).
  images: { unoptimized: true },
  // Permite importar los componentes de la web desde ../src (reuso) — se usa en la Fase 4.
  experimental: { externalDir: true },
  webpack: (config) => {
    // Shim de next-auth/react: los componentes reusados usan useSession(); en la app
    // la sesión viene de nuestro AuthProvider (token), no de NextAuth.
    config.resolve.alias["next-auth/react"] = path.resolve(
      __dirname,
      "src/shims/next-auth-react.tsx"
    );
    return config;
  },
};

export default nextConfig;
