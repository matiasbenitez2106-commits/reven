"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSession } from "next-auth/react";
import { Home, Search, Plus, MessageCircle, User } from "lucide-react";
import { cn } from "@/lib/utils";

// Piel ".barra-mobile" del prototipo: papel translúcido con blur, rótulos
// condensados y el botón central "publicar" como sticker verde (redondo,
// rotado, con anillo de cartulina) elevado sobre la barra.
export function BottomNav() {
  const pathname = usePathname();
  const { data: session } = useSession();

  const items = [
    { href: "/", icon: Home, label: "Inicio" },
    { href: "/buscar", icon: Search, label: "Buscar" },
    { href: "/publicar", icon: Plus, label: "Publicar", cta: true },
    { href: "/mensajes", icon: MessageCircle, label: "Mensajes" },
    { href: session?.user ? "/cuenta" : "/ingresar", icon: User, label: "Perfil" },
  ];

  return (
    <nav className="barra-papel fixed bottom-0 left-0 right-0 z-40 border-t border-linea pb-[env(safe-area-inset-bottom)] sm:hidden">
      <div className="grid grid-cols-5 items-end px-2 pb-1.5 pt-1">
        {items.map((it) => {
          const active = pathname === it.href;
          const Icon = it.icon;
          if (it.cta) {
            return (
              <Link key={it.label} href={it.href} aria-label={it.label} className="grid justify-items-center">
                <span
                  className="grid h-12 w-12 -translate-y-3.5 -rotate-3 place-items-center rounded-full bg-verde text-white transition active:scale-95"
                  style={{ boxShadow: "0 0 0 3px var(--blanco-recorte), var(--sombra-sticker)" }}
                >
                  <Icon className="h-6 w-6" />
                </span>
              </Link>
            );
          }
          return (
            <Link
              key={it.label}
              href={it.href}
              className={cn(
                "grid justify-items-center gap-0.5 py-1",
                active ? "text-tinta" : "text-tinta-2"
              )}
            >
              <Icon className="h-[1.4rem] w-[1.4rem]" />
              <span className="font-etiqueta text-[0.6875rem] font-semibold uppercase tracking-[0.05em]">
                {it.label}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
