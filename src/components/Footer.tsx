"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSession } from "next-auth/react";
import { Logo } from "./Logo";

// Piel ".pie" del prototipo: regla editorial gruesa arriba, fondo papel (el del
// body), rótulos condensados en mayúsculas y links que subrayan al hover.
// Mensajes es la única pantalla tipo app (full-height, scrollea el hilo): sin footer.
export function Footer() {
  const pathname = usePathname();
  const { data: session } = useSession();
  const loggedIn = !!session?.user;

  if (pathname?.startsWith("/mensajes")) return null;

  return (
    <footer className="mt-16 border-t-2 border-linea-fuerte">
      <div className="mx-auto max-w-6xl px-4 pb-6 pt-12">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <Link href="/" className="inline-flex items-center" aria-label="trato — inicio">
              <Logo size="sm" />
            </Link>
            <p className="mt-2 max-w-xs text-sm text-tinta-2">
              Comprá y vendé lo que quieras, entre personas verificadas. Sin comisiones.
            </p>
          </div>
          <div className="grid grid-cols-2 gap-8 text-sm sm:grid-cols-3">
            <div>
              <p className="font-etiqueta text-xs uppercase tracking-etiqueta text-tinta-2">trato</p>
              <ul className="mt-3 space-y-1.5 text-tinta-2">
                <li><Link href="/buscar" className="hover:text-tinta hover:underline hover:underline-offset-[3px]">Explorar</Link></li>
                <li><Link href="/publicar" className="hover:text-tinta hover:underline hover:underline-offset-[3px]">Publicar</Link></li>
                <li><Link href="/contacto" className="hover:text-tinta hover:underline hover:underline-offset-[3px]">Contacto / Soporte</Link></li>
                <li><Link href="/seguridad" className="hover:text-tinta hover:underline hover:underline-offset-[3px]">Seguridad</Link></li>
              </ul>
            </div>
            <div>
              <p className="font-etiqueta text-xs uppercase tracking-etiqueta text-tinta-2">Cuenta</p>
              <ul className="mt-3 space-y-1.5 text-tinta-2">
                {loggedIn ? (
                  <>
                    <li><Link href="/cuenta" className="hover:text-tinta hover:underline hover:underline-offset-[3px]">Mi cuenta</Link></li>
                    <li><Link href="/mis-publicaciones" className="hover:text-tinta hover:underline hover:underline-offset-[3px]">Mis publicaciones</Link></li>
                  </>
                ) : (
                  <>
                    <li><Link href="/ingresar" className="hover:text-tinta hover:underline hover:underline-offset-[3px]">Ingresar</Link></li>
                    <li><Link href="/registrarse" className="hover:text-tinta hover:underline hover:underline-offset-[3px]">Crear cuenta</Link></li>
                  </>
                )}
                <li><Link href="/verificacion" className="hover:text-tinta hover:underline hover:underline-offset-[3px]">Verificación</Link></li>
              </ul>
            </div>
            <div>
              <p className="font-etiqueta text-xs uppercase tracking-etiqueta text-tinta-2">Legal</p>
              <ul className="mt-3 space-y-1.5 text-tinta-2">
                <li><Link href="/terminos" className="hover:text-tinta hover:underline hover:underline-offset-[3px]">Términos y Condiciones</Link></li>
                <li><Link href="/privacidad" className="hover:text-tinta hover:underline hover:underline-offset-[3px]">Política de Privacidad</Link></li>
                <li className="pt-1 text-tinta-3">Identidad verificada · Datos encriptados</li>
              </ul>
            </div>
          </div>
        </div>
        <div className="mt-8 flex flex-col gap-2 border-t border-linea pt-4 font-etiqueta text-xs uppercase tracking-[0.06em] text-tinta-2 sm:flex-row sm:items-center sm:justify-between">
          <p className="flex items-center gap-1.5">
            <span>© {new Date().getFullYear()} trato · Hecho en Argentina</span>
            {/* Banderita como sticker scrapbook (decorativa; el texto ya lo dice).
                El prototipo prohíbe emojis en UI → SVG en vez de 🇦🇷. */}
            <svg
              aria-hidden="true"
              width="18"
              height="12"
              viewBox="0 0 24 16"
              className="-rotate-[4deg] rounded-[2px] shadow-sm"
            >
              <rect width="24" height="16" fill="#ffffff" />
              <rect width="24" height="5.34" fill="#74acdf" />
              <rect width="24" height="5.34" y="10.66" fill="#74acdf" />
              <circle cx="12" cy="8" r="1.6" fill="#f6b40e" />
            </svg>
          </p>
          <p className="flex gap-4">
            <Link href="/terminos" className="hover:text-tinta">Términos</Link>
            <Link href="/privacidad" className="hover:text-tinta">Privacidad</Link>
          </p>
        </div>
      </div>
    </footer>
  );
}
