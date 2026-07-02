import { cn } from "@/lib/utils";

// Aviso del prototipo: cajita verde-tinte (o neutra) con ícono a la izquierda.
// El ícono lo pasa el llamador (lucide) y hereda el color del wrapper.
export function Aviso({
  children,
  icon,
  neutro = false,
  className,
}: {
  children: React.ReactNode;
  icon?: React.ReactNode;
  neutro?: boolean;
  className?: string;
}) {
  return (
    <div className={cn("aviso", neutro && "aviso--neutro", className)}>
      {icon && (
        <span
          aria-hidden="true"
          className={cn("mt-0.5 shrink-0", neutro ? "text-tinta-2" : "text-verde-texto")}
        >
          {icon}
        </span>
      )}
      <div className="min-w-0">{children}</div>
    </div>
  );
}
