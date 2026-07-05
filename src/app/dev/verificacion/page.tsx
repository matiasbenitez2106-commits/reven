import { notFound } from "next/navigation";
import { ShieldCheck } from "lucide-react";
import { VerificationFlow } from "@/components/verification/VerificationFlow";

// Muestrario del flujo de verificación (Tanda 2): /verificacion real exige
// sesión server-side, así que esta demo pinta el mismo encabezado + el
// VerificationFlow real para review de la piel sin login. La lógica de
// captura/scanner/face-api es la misma (no se toca). SOLO dev: 404 en prod.
export const metadata = { robots: { index: false, follow: false } };

export default function DevVerificacionPage() {
  if (process.env.NODE_ENV === "production") notFound();

  return (
    <div className="mx-auto max-w-2xl px-4 py-10">
      <div className="mb-6 flex items-center gap-3">
        <ShieldCheck className="h-6 w-6 text-verde-texto" />
        <h1 className="titulo">Verificación de identidad</h1>
      </div>

      <div className="mb-6 rounded-m bg-verde-tinte p-4 text-sm text-verde-texto">
        <p className="font-medium">¿Por qué verificamos identidad?</p>
        <p className="mt-1">
          trato es una comunidad de personas reales. Verificar tu identidad genera confianza y
          reduce estafas. Tus datos se guardan <strong>encriptados</strong> y no se muestran
          públicamente.
        </p>
      </div>

      <VerificationFlow />
    </div>
  );
}
