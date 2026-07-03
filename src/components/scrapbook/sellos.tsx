"use client";

import { useId, type CSSProperties } from "react";
import { cn } from "@/lib/utils";

/* ============================================================
   Piezas SVG con <defs> (sello de goma, matasellos, moño vichy).
   Los ids internos (aro del textPath, pattern del vichy) se generan
   con useId() para que varias instancias en una misma página no
   colisionen (deuda señalada en Fase 0). Markup canónico copiado
   del prototipo (design-system.html / pantallas/perfil.html).
   ============================================================ */

function rotStyle(rot?: string, style?: CSSProperties): CSSProperties | undefined {
  if (!rot) return style;
  return { ...style, ["--rot"]: rot } as CSSProperties;
}

/** Sello de goma del pasaporte. `centro="check"` estampa el tick; un string
 *  corto ("48", "2024") va como número grande. `pendiente` = aro punteado
 *  (logro todavía no desbloqueado). Con `etiqueta` es contenido (role=img);
 *  sin ella, decorativo. */
export function SelloGoma({
  texto,
  centro = "check",
  variante,
  pendiente = false,
  etiqueta,
  className,
  style,
  rot,
}: {
  texto: string;
  centro?: "check" | string;
  variante?: "tinta" | "oxido";
  pendiente?: boolean;
  etiqueta?: string;
  className?: string;
  style?: CSSProperties;
  rot?: string;
}) {
  const id = useId();
  const aroId = `aro-${id}`;
  return (
    <svg
      viewBox="0 0 120 120"
      {...(etiqueta ? { role: "img", "aria-label": etiqueta } : { "aria-hidden": true })}
      className={cn(
        "sello-goma pointer-events-none",
        variante && `sello-goma--${variante}`,
        pendiente && "sello-goma--pendiente",
        className
      )}
      style={rotStyle(rot, style)}
    >
      <defs>
        <path id={aroId} d="M60 16 a44 44 0 1 1 -0.01 0" fill="none" />
      </defs>
      {pendiente ? (
        <circle cx="60" cy="60" r="54" fill="none" stroke="currentColor" strokeWidth="3" strokeDasharray="7 6" />
      ) : (
        <>
          <circle cx="60" cy="60" r="54" fill="none" stroke="currentColor" strokeWidth="3" />
          <circle cx="60" cy="60" r="35" fill="none" stroke="currentColor" strokeWidth="1.4" strokeDasharray="3 5" />
        </>
      )}
      <text
        fontSize="12"
        letterSpacing="2.4"
        fill="currentColor"
        fontFamily="Archivo Narrow, sans-serif"
        fontWeight="700"
      >
        <textPath href={`#${aroId}`}>{texto}</textPath>
      </text>
      {centro === "check" ? (
        <path
          d="M47 61 l9 9 l18 -20"
          fill="none"
          stroke="currentColor"
          strokeWidth="5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      ) : centro.length <= 2 ? (
        <text x="60" y="71" textAnchor="middle" fontSize="30" fontWeight="700" fill="currentColor" fontFamily="Archivo Narrow, sans-serif">
          {centro}
        </text>
      ) : (
        <text x="60" y="69" textAnchor="middle" fontSize="24" fontWeight="700" fill="currentColor" fontFamily="Archivo Narrow, sans-serif">
          {centro}
        </text>
      )}
    </svg>
  );
}

/** Matasellos postal: aro doble + texto en arco + fecha al centro + ondas. */
export function Matasellos({
  arco,
  fecha,
  anio,
  oxido = false,
  etiqueta,
  className,
  style,
  rot,
}: {
  arco: string;
  fecha: string;
  anio?: string;
  oxido?: boolean;
  etiqueta?: string;
  className?: string;
  style?: CSSProperties;
  rot?: string;
}) {
  const id = useId();
  const arcoId = `arco-${id}`;
  return (
    <svg
      viewBox="0 0 120 70"
      {...(etiqueta ? { role: "img", "aria-label": etiqueta } : { "aria-hidden": true })}
      className={cn("matasellos", oxido && "matasellos--oxido", className)}
      style={rotStyle(rot, style)}
    >
      <g fill="none" stroke="currentColor" strokeWidth="2">
        <circle cx="38" cy="35" r="30" />
        <circle cx="38" cy="35" r="22.5" strokeWidth="1.1" />
        <path
          d="M74 16 C88 12 104 12 116 16 M76 26 C90 22 104 22 118 26 M76 36 C90 32 104 32 118 36 M74 46 C88 42 104 42 116 46"
          strokeLinecap="round"
        />
      </g>
      <defs>
        <path id={arcoId} d="M38 14 a21 21 0 1 1 -0.01 0" fill="none" />
      </defs>
      <text fontSize="8" letterSpacing="1.5" fill="currentColor" fontFamily="Archivo Narrow, sans-serif" fontWeight="600">
        <textPath href={`#${arcoId}`}>{arco}</textPath>
      </text>
      <text x="38" y="38" textAnchor="middle" fontSize="9" fill="currentColor" fontFamily="Archivo Narrow, sans-serif" fontWeight="700">
        {fecha}
      </text>
      {anio && (
        <text x="38" y="47" textAnchor="middle" fontSize="7.5" fill="currentColor" fontFamily="Archivo Narrow, sans-serif">
          {anio}
        </text>
      )}
    </svg>
  );
}

/** Moño de cuadrillé vichy (decorativo siempre). */
export function MonoVichy({
  verde = false,
  chico = false,
  className,
  style,
  rot,
}: {
  verde?: boolean;
  chico?: boolean;
  className?: string;
  style?: CSSProperties;
  rot?: string;
}) {
  const id = useId();
  const patternId = `vichy-${id}`;
  return (
    <svg
      viewBox="0 0 84 46"
      aria-hidden="true"
      className={cn("mono-vichy pointer-events-none", verde && "mono-vichy--verde", chico && "mono-vichy--chico", className)}
      style={rotStyle(rot, style)}
    >
      <defs>
        <pattern id={patternId} width="7" height="7" patternUnits="userSpaceOnUse">
          <rect width="7" height="7" fill="currentColor" opacity=".13" />
          <rect width="3.5" height="7" fill="currentColor" opacity=".2" />
          <rect width="7" height="3.5" fill="currentColor" opacity=".2" />
          <rect width="3.5" height="3.5" fill="currentColor" opacity=".34" />
        </pattern>
      </defs>
      <g fill={`url(#${patternId})`} stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round">
        <path d="M42 22 C33 8 12 5 9.5 17 C7 29 29 33 42 24 Z" />
        <path d="M42 22 C51 8 72 5 74.5 17 C77 29 55 33 42 24 Z" />
        <path d="M34 27 L27 42 L36 39 Z" />
        <path d="M50 27 L57 42 L48 39 Z" />
        <rect x="36.5" y="16.5" width="11" height="12" rx="3" />
      </g>
    </svg>
  );
}
