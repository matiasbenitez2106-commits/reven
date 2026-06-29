import "./globals.css";
import type { ReactNode } from "react";
import { Providers } from "./providers";
import { BottomNav } from "@/components/BottomNav";

export const metadata = {
  title: "trato",
  description: "trato — app",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="es">
      <body className="min-h-screen font-sans">
        <Providers>
          {children}
          {/* Nav inferior reusada de la web (sm:hidden → ideal para el teléfono). */}
          <BottomNav />
        </Providers>
      </body>
    </html>
  );
}
