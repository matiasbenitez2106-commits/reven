import { ButtonHTMLAttributes, forwardRef } from "react";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

type Variant = "primary" | "tinta" | "secondary" | "ghost" | "danger";
type Size = "sm" | "md" | "lg";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
  loading?: boolean;
}

// Piel "scrapbook v3" (los .boton del prototipo). SOLO estilos: la API y el
// comportamiento (loading, disabled) no cambian. "danger" no existe en el
// prototipo: se mantiene en rojo (semántica de peligro) con la misma forma.
const variants: Record<Variant, string> = {
  primary: "bg-verde text-white hover:bg-verde-profundo",
  tinta: "bg-tinta text-papel hover:shadow-tarjeta-hover",
  secondary:
    "border-[1.5px] border-tinta bg-transparent text-tinta hover:bg-tinta hover:text-papel",
  ghost: "text-tinta-2 hover:bg-superficie-2 hover:text-tinta",
  danger: "bg-red-600 text-white hover:bg-red-700",
};

const sizes: Record<Size, string> = {
  sm: "h-8 px-4 text-[0.8125rem]",
  md: "h-10 px-5 text-sm",
  lg: "h-12 px-8 text-base",
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { className, variant = "primary", size = "md", loading, disabled, children, ...props },
  ref
) {
  return (
    <button
      ref={ref}
      disabled={disabled || loading}
      className={cn(
        "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-pastilla font-semibold transition active:scale-[0.97] disabled:pointer-events-none disabled:opacity-45",
        variants[variant],
        sizes[size],
        className
      )}
      {...props}
    >
      {loading && <Loader2 className="h-4 w-4 animate-spin" />}
      {children}
    </button>
  );
});
