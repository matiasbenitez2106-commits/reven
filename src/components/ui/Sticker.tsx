import { cn } from "@/lib/utils";

type Kind = "nuevo" | "oferta" | "vendido" | "reservado" | "pro" | "pro-plus";

// Sticker de estado del prototipo: vinilo apenas rotado con borde die-cut
// (anillo de cartulina + sombra). Decorativo/etiqueta, no interactivo.
const kinds: Record<Kind, string> = {
  nuevo: "bg-verde text-white",
  oferta: "bg-oxido text-white",
  vendido: "bg-tinta text-papel",
  reservado: "bg-superficie-2 text-tinta",
  pro: "bg-tinta text-papel",
  "pro-plus": "bg-verde text-white",
};

export function Sticker({
  kind,
  children,
  className,
}: {
  kind: Kind;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-block -rotate-3 rounded-pastilla px-3 py-1 font-etiqueta text-xs font-bold uppercase tracking-[0.08em]",
        kinds[kind],
        className
      )}
      style={{ boxShadow: "0 0 0 3px var(--blanco-recorte), var(--sombra-sticker)" }}
    >
      {children}
    </span>
  );
}
