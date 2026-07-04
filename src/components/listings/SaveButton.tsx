"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { Heart } from "lucide-react";
import { cn } from "@/lib/utils";

// "Tu álbum": guardar un favorito pega un sticker de vinilo sobre la foto
// (animación pegar-sticker del kit; prefers-reduced-motion la salta) y avisa
// con la tostada-papelito. Misma API y comportamiento de siempre:
// - sin sesión → /ingresar (igual que el detalle, no se inventa otro flujo)
// - un click = UN request a POST /api/favorites (guard anti reentradas)
export function SaveButton({
  listingId,
  initialFavorited,
  variant = "full",
}: {
  listingId: string;
  initialFavorited: boolean;
  variant?: "full" | "icon";
}) {
  const router = useRouter();
  const { data: session } = useSession();
  const [fav, setFav] = useState(initialFavorited);
  const [toast, setToast] = useState<string | null>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  // La tostada va por portal al <body>: las tarjetas de la grilla tienen
  // transform (rotaciones scrapbook) y un ancestro con transform atrapa a los
  // hijos position:fixed. El portal la saca para que flote abajo del viewport.
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  // Guard anti doble-click con ref: el estado de React no alcanza (dos clicks en
  // el mismo tick verían loading=false); el ref corta sincrónicamente.
  const inFlight = useRef(false);

  async function toggle(e: React.MouseEvent) {
    // El corazón vive DENTRO del <Link> de la tarjeta: el click no debe navegar.
    e.preventDefault();
    e.stopPropagation();
    if (inFlight.current) return; // en vuelo: clicks extra = cero requests
    if (!session?.user) {
      router.push(`/ingresar?callbackUrl=/articulos/${listingId}`);
      return;
    }
    inFlight.current = true;
    try {
      const res = await fetch("/api/favorites", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ listingId }),
      });
      if (res.ok) {
        const j = await res.json();
        setFav(j.favorited);
        setToast(j.favorited ? "pegado en tu álbum" : "sacado de tu álbum");
        if (toastTimer.current) clearTimeout(toastTimer.current);
        toastTimer.current = setTimeout(() => setToast(null), 1800);
        router.refresh();
      }
    } finally {
      inFlight.current = false;
    }
  }

  const label = fav ? "Sacar del álbum" : "Guardar en tu álbum";
  const tostada = mounted
    ? createPortal(
        <span className={cn("tostada", toast && "visible")} role="status">
          {toast}
        </span>,
        document.body
      )
    : null;

  if (variant === "icon") {
    return (
      <>
        <button
          type="button"
          onClick={toggle}
          aria-pressed={fav}
          aria-label={label}
          title={label}
          className={cn("boton-corazon", fav && "pegado")}
        >
          <Heart aria-hidden="true" />
        </button>
        {tostada}
      </>
    );
  }

  return (
    <>
      <button
        type="button"
        onClick={toggle}
        aria-pressed={fav}
        className={cn(
          "inline-flex h-10 items-center justify-center gap-2 rounded-pastilla border px-5 text-sm font-semibold transition active:scale-[0.97]",
          fav
            ? "border-oxido bg-oxido-tinte text-oxido-texto"
            : "border-linea bg-superficie text-tinta hover:border-tinta"
        )}
      >
        <Heart aria-hidden="true" className={cn("h-4 w-4", fav && "fill-current")} />
        {fav ? "En tu álbum" : "Guardar en tu álbum"}
      </button>
      {tostada}
    </>
  );
}
