import type { CSSProperties, ReactNode } from "react";
import { cn } from "@/lib/utils";

/* ============================================================
   Kit scrapbook v3 — piezas CSS puras (un componente por pieza).
   Los estilos viven en src/app/scrapbook.css (copiado EXACTO del
   prototipo). Acá solo se arma el markup canónico.
   Convención: lo decorativo lleva aria-hidden (el CSS ya trae
   pointer-events:none en los sujetadores); lo que muestra CONTENIDO
   real (precio, nota, testimonio) NO se oculta al lector de pantalla.
   ============================================================ */

// Rotación por instancia (patrón --rot del prototipo, con fallback en CSS).
function rotStyle(varName: string, rot?: string, style?: CSSProperties): CSSProperties | undefined {
  if (!rot) return style;
  return { ...style, [varName]: rot } as CSSProperties;
}

type Comun = { className?: string; style?: CSSProperties; rot?: string };

/* ---------- Cintas ---------- */

export function CintaWashi({
  variante = "crema",
  corta = false,
  className,
  style,
  rot,
}: Comun & {
  variante?: "crema" | "verde" | "oxido" | "vichy" | "vichy-verde" | "negra";
  corta?: boolean;
}) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "cinta pointer-events-none",
        variante !== "crema" && `cinta--${variante}`,
        corta && "cinta--corta",
        className
      )}
      style={rotStyle("--rot-cinta", rot, style)}
    />
  );
}

export function CintaEsquina({ der = false, className, style, rot }: Comun & { der?: boolean }) {
  return (
    <span
      aria-hidden="true"
      className={cn("cinta-esquina pointer-events-none", der && "cinta-esquina--der", className)}
      style={rotStyle("--rot-cinta", rot, style)}
    />
  );
}

/* ---------- Fotos y papeles ---------- */

export function Polaroid({
  src,
  alt,
  pie,
  pila = false,
  className,
  style,
  rot,
  children,
}: Comun & { src: string; alt: string; pie?: ReactNode; pila?: boolean; children?: ReactNode }) {
  return (
    <span className={cn("polaroid", pila && "pila", className)} style={rotStyle("--rot", rot, style)}>
      {children}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={src} alt={alt} />
      {pie && <span className="polaroid-pie">{pie}</span>}
    </span>
  );
}

export function FotoRecorte({
  src,
  alt,
  className,
  style,
  rot,
}: Comun & { src: string; alt: string }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={src} alt={alt} className={cn("foto-recorte", className)} style={rotStyle("--rot", rot, style)} />
  );
}

export function PapelCuadriculado({ className, style, rot, children }: Comun & { children?: ReactNode }) {
  return (
    <div className={cn("papel-cuadriculado", className)} style={rotStyle("--rot", rot, style)}>
      {children}
    </div>
  );
}

export function BandaPapel({ className, children }: { className?: string; children?: ReactNode }) {
  return <div className={cn("banda-papel", className)}>{children}</div>;
}

export function Nota({ className, style, rot, children }: Comun & { children: ReactNode }) {
  return (
    <div className={cn("nota", className)} style={rotStyle("--rot", rot, style)}>
      {children}
    </div>
  );
}

export function Pila({ className, style, rot, children }: Comun & { children: ReactNode }) {
  return (
    <div className={cn("pila", className)} style={rotStyle("--rot", rot, style)}>
      {children}
    </div>
  );
}

export function TrozoPapel({
  variante,
  className,
  style,
  rot,
  children,
}: Comun & { variante?: "kraft" | "crema"; children: ReactNode }) {
  return (
    <div
      className={cn("trozo-papel", variante && `trozo-papel--${variante}`, className)}
      style={rotStyle("--rot", rot, style)}
    >
      {children}
    </div>
  );
}

export function HojaCuaderno({ className, children }: { className?: string; children: ReactNode }) {
  return <div className={cn("hoja-cuaderno", className)}>{children}</div>;
}

export function PapelFibras({ className, children }: { className?: string; children: ReactNode }) {
  return <div className={cn("papel-fibras", className)}>{children}</div>;
}

/* ---------- Sujetadores (decorativos; el CSS los posiciona absolutos) ---------- */

export function Broche({ color, className, style, rot }: Comun & { color?: "verde" | "oxido" }) {
  return (
    <span
      aria-hidden="true"
      className={cn("broche", color && `broche--${color}`, className)}
      style={rotStyle("--rot", rot, style)}
    />
  );
}

export function Chinche({ color, className, style }: Comun & { color?: "verde" | "tinta" }) {
  return <span aria-hidden="true" className={cn("chinche", color && `chinche--${color}`, className)} style={style} />;
}

export function ClipPapel({ color, className, style, rot }: Comun & { color?: "verde" | "oxido" }) {
  return (
    <span
      aria-hidden="true"
      className={cn("clip-papel", color && `clip-papel--${color}`, className)}
      style={rotStyle("--rot", rot, style)}
    />
  );
}

export function Esquinero({
  pos,
  tinta = false,
  className,
  style,
}: Comun & { pos: "tl" | "tr" | "br" | "bl"; tinta?: boolean }) {
  return (
    <span
      aria-hidden="true"
      className={cn("esquinero", `esquinero--${pos}`, tinta && "esquinero--tinta", className)}
      style={style}
    />
  );
}

export function BotonCostura({ color, className, style }: Comun & { color?: "oxido" | "crema" }) {
  return (
    <span
      aria-hidden="true"
      className={cn("boton-costura pointer-events-none", color && `boton-costura--${color}`, className)}
      style={style}
    />
  );
}

/* ---------- Hitos y adornos ---------- */

export function SelloLacre({
  color,
  grande = false,
  etiqueta,
  className,
  style,
  rot,
}: Comun & { color?: "oxido" | "tinta"; grande?: boolean; etiqueta?: string }) {
  return (
    <span
      {...(etiqueta ? { role: "img", "aria-label": etiqueta } : { "aria-hidden": true })}
      className={cn(
        "sello-lacre pointer-events-none",
        color && `sello-lacre--${color}`,
        grande && "sello-lacre--grande",
        className
      )}
      style={rotStyle("--rot", rot, style)}
    />
  );
}

export function Flor({
  tipo,
  color,
  className,
  style,
  rot,
}: Comun & { tipo: "margarita" | "ramita" | "hojita"; color?: "tinta" | "oxido" }) {
  return (
    <span
      aria-hidden="true"
      className={cn("flor pointer-events-none", `flor--${tipo}`, color && `flor--${color}`, className)}
      style={rotStyle("--rot", rot, style)}
    />
  );
}

export function Destello({
  tam,
  color,
  className,
  style,
}: Comun & { tam?: "chico" | "grande"; color?: "verde" | "tinta" }) {
  return (
    <span
      aria-hidden="true"
      className={cn("destello pointer-events-none", tam && `destello--${tam}`, color && `destello--${color}`, className)}
      style={style}
    />
  );
}

export function Estrella({
  variante = "sticker",
  color,
  chica = false,
  className,
  style,
  rot,
}: Comun & { variante?: "sticker" | "cosida" | "garabato"; color?: "oxido" | "tinta"; chica?: boolean }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "estrella pointer-events-none",
        variante !== "sticker" && `estrella--${variante}`,
        color && `estrella--${color}`,
        chica && "estrella--chica",
        className
      )}
      style={rotStyle("--rot", rot, style)}
    />
  );
}

/* ---------- Tipografía y tinta ---------- */

export function RecortePalabra({ palabra, className }: { palabra: string; className?: string }) {
  return (
    <span role="text" aria-label={palabra} className={cn("recorte-palabra", className)}>
      {Array.from(palabra).map((letra, i) => (
        <b key={i} aria-hidden="true">
          {letra}
        </b>
      ))}
    </span>
  );
}

export function Garabato({
  tipo,
  color,
  className,
  style,
  rot,
}: Comun & { tipo: "flecha" | "espiral" | "estallido"; color?: "tinta" | "verde" }) {
  return (
    <span
      aria-hidden="true"
      className={cn("garabato pointer-events-none", `garabato--${tipo}`, color && `garabato--${color}`, className)}
      style={rotStyle("--rot", rot, style)}
    />
  );
}

export function TachadoGarabato({ className, children }: { className?: string; children: ReactNode }) {
  return <span className={cn("tachado-garabato", className)}>{children}</span>;
}

/* ---------- Papel y correo ---------- */

export function Estampilla({
  avatar = false,
  className,
  style,
  rot,
  children,
}: Comun & { avatar?: boolean; children: ReactNode }) {
  return (
    <span
      className={cn("estampilla", avatar && "estampilla--avatar", className)}
      style={rotStyle("--rot", rot, style)}
    >
      {children}
    </span>
  );
}

export function FrasePegada({
  firma,
  className,
  style,
  rot,
  children,
}: Comun & { firma?: ReactNode; children: ReactNode }) {
  return (
    <span className={cn("frase-pegada", className)} style={rotStyle("--rot", rot, style)}>
      {children}
      {firma && <span className="firma">{firma}</span>}
    </span>
  );
}

export function Sobre({ className, style, rot, children }: Comun & { children?: ReactNode }) {
  return (
    <span aria-hidden="true" className={cn("sobre pointer-events-none", className)} style={rotStyle("--rot", rot, style)}>
      {children}
    </span>
  );
}

export function TiraPelicula({ srcs, className }: { srcs: string[]; className?: string }) {
  return (
    <span aria-hidden="true" className={cn("tira-pelicula pointer-events-none", className)}>
      {srcs.map((src, i) => (
        // eslint-disable-next-line @next/next/no-img-element
        <img key={i} src={src} alt="" />
      ))}
    </span>
  );
}

export function Colgante({
  grande = false,
  className,
  style,
  rot,
  children,
}: Comun & { grande?: boolean; children: ReactNode }) {
  return (
    <span
      className={cn("colgante", grande && "colgante--grande", className)}
      style={rotStyle("--rot", rot, style)}
    >
      {children}
    </span>
  );
}

export function Ticket({
  titulo,
  detalle,
  verde = false,
  className,
}: {
  titulo: ReactNode;
  detalle?: ReactNode;
  verde?: boolean;
  className?: string;
}) {
  return (
    <span className={cn("ticket", verde && "ticket--verde", className)}>
      <b>{titulo}</b>
      {detalle && <i>{detalle}</i>}
    </span>
  );
}

export function RecorteProducto({
  src,
  alt = "",
  className,
  style,
  rot,
}: Comun & { src: string; alt?: string }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt={alt}
      aria-hidden={alt === "" ? true : undefined}
      className={cn("recorte-producto pointer-events-none", className)}
      style={rotStyle("--rot", rot, style)}
    />
  );
}
