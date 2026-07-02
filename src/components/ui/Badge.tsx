import { cn } from "@/lib/utils";

type Color = "gray" | "green" | "yellow" | "red" | "blue" | "brand";

// Piel "chip" del prototipo: condensada, mayúsculas, pastilla. La API de
// colores se mantiene; se mapea a los tokens (green/brand → verde-tinte,
// yellow → óxido cálido; red/blue quedan semánticos para errores/info).
const colors: Record<Color, string> = {
  gray: "bg-superficie-2 text-tinta-2",
  green: "bg-verde-tinte text-verde-texto",
  yellow: "bg-oxido-tinte text-oxido-texto",
  red: "bg-red-100 dark:bg-red-900/40 text-red-800 dark:text-red-300",
  blue: "bg-blue-100 dark:bg-blue-900/40 text-blue-800 dark:text-blue-300",
  brand: "bg-verde-tinte text-verde-texto",
};

export function Badge({
  children,
  color = "gray",
  className,
}: {
  children: React.ReactNode;
  color?: Color;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 whitespace-nowrap rounded-pastilla px-2.5 py-1 font-etiqueta text-[0.6875rem] font-semibold uppercase tracking-[0.06em]",
        colors[color],
        className
      )}
    >
      {children}
    </span>
  );
}
