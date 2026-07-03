"use client";

import { useState, useEffect } from "react";
import { ImageOff, ZoomIn, X, ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

// Piel "galería polaroid" del prototipo (Fase 5). La LÓGICA es la misma de
// siempre: estado activo, lightbox con zoom y navegación por teclado.
// Las fotos las sube gente real (cualquier proporción): proporción FIJA 4/5
// con object-cover en el marco (no se deforman) y el lightbox muestra la
// foto completa (object-contain). pie/rotulo son opcionales y aditivos.
export function Gallery({
  images,
  title,
  pie,
  rotulo,
}: {
  images: { url: string }[];
  title: string;
  pie?: string;
  rotulo?: string;
}) {
  const [active, setActive] = useState(0);
  const [zoom, setZoom] = useState(false);

  const go = (d: number) => setActive((i) => (i + d + images.length) % images.length);

  // Cerrar lightbox / navegar con teclado
  useEffect(() => {
    if (!zoom) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setZoom(false);
      if (e.key === "ArrowRight") go(1);
      if (e.key === "ArrowLeft") go(-1);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [zoom, images.length]);

  if (!images.length) {
    return (
      <div className="flex aspect-[4/5] items-center justify-center rounded-s border-4 border-recorte bg-superficie-2 text-tinta-3 shadow-tarjeta">
        <ImageOff className="h-12 w-12" />
      </div>
    );
  }

  const numero = (n: number) => String(n).padStart(2, "0");

  return (
    <div>
      <figure className="galeria-principal">
        <div className="polaroid pila" style={{ ["--rot" as string]: "-1.2deg", display: "block" }}>
          <span className="broche broche--verde" aria-hidden="true" />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={images[active].url}
            alt={title}
            onClick={() => setZoom(true)}
            className="aspect-[4/5] w-full cursor-zoom-in object-cover"
          />
          {pie && <span className="polaroid-pie">{pie}</span>}
          <button
            onClick={() => setZoom(true)}
            className="absolute right-3 top-3 z-[2] flex h-9 w-9 items-center justify-center rounded-pastilla border border-linea bg-superficie text-tinta shadow-sticker transition hover:border-tinta"
            aria-label="Ampliar"
          >
            <ZoomIn className="h-4 w-4" />
          </button>
        </div>
      </figure>

      {images.length > 1 && (
        <div className="miniaturas" role="group" aria-label="Fotos de la publicación">
          {images.map((im, i) => (
            <button
              key={im.url}
              onClick={() => setActive(i)}
              className={cn("miniatura", i === active && "miniatura--activa")}
              aria-current={i === active ? "true" : undefined}
              aria-label={`Foto ${i + 1} de ${images.length}`}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={im.url} alt="" />
            </button>
          ))}
        </div>
      )}

      {(images.length > 1 || rotulo) && (
        <div className="galeria-pie">
          <span className="etiqueta">
            foto {numero(active + 1)} / {numero(images.length)}
          </span>
          {rotulo && <span className="etiqueta etiqueta-rotulo">{rotulo}</span>}
        </div>
      )}

      {/* Lightbox con zoom */}
      {zoom && (
        <div
          className="fixed inset-0 z-[1000] flex items-center justify-center bg-black/90 p-4"
          onClick={() => setZoom(false)}
        >
          <button
            className="absolute right-4 top-4 rounded-full bg-white/10 p-2 text-white hover:bg-white/20"
            aria-label="Cerrar"
          >
            <X className="h-6 w-6" />
          </button>
          {images.length > 1 && (
            <>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  go(-1);
                }}
                className="absolute left-4 rounded-full bg-white/10 p-2 text-white hover:bg-white/20"
                aria-label="Anterior"
              >
                <ChevronLeft className="h-6 w-6" />
              </button>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  go(1);
                }}
                className="absolute right-4 top-1/2 rounded-full bg-white/10 p-2 text-white hover:bg-white/20"
                aria-label="Siguiente"
              >
                <ChevronRight className="h-6 w-6" />
              </button>
            </>
          )}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={images[active].url}
            alt={title}
            onClick={(e) => e.stopPropagation()}
            className="max-h-[90vh] max-w-full object-contain"
          />
        </div>
      )}
    </div>
  );
}
