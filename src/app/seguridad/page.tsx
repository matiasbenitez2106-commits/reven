import Link from "next/link";
import { ShieldCheck, Check } from "lucide-react";
import { SAFETY_TIPS } from "@/lib/safety";

export const metadata = { title: "Seguridad en Trato" };

export default function SafetyPage() {
  return (
    <div className="mx-auto max-w-2xl px-4 py-10">
      <h1 className="flex items-center gap-3 titulo">
        <ShieldCheck className="h-6 w-6 text-verde-texto" /> Seguridad en Trato
      </h1>
      <p className="mt-2 text-tinta-2">
        En Trato todos se verifican con su identidad, pero para la entrega en persona unos
        cuidados simples nunca están de más. Seguí estos consejos y cerrá el trato tranquilo.
      </p>

      <h2 className="mt-8 text-lg font-semibold">Cuando se encuentren a entregar o recibir</h2>
      <ul className="mt-3 space-y-2.5">
        {SAFETY_TIPS.map((tip) => (
          <li
            key={tip.text}
            className="flex items-start gap-3 rounded-m border border-linea bg-superficie p-4"
          >
            <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-verde-tinte text-verde-texto">
              <Check className="h-3.5 w-3.5" />
            </span>
            <span className="text-sm text-tinta-2">{tip.text}</span>
          </li>
        ))}
      </ul>

      <p className="mt-6 text-sm text-tinta-2">
        Ante cualquier duda, escribinos desde{" "}
        <Link href="/contacto" className="font-medium text-verde-texto hover:underline">
          Contacto
        </Link>{" "}
        — estamos para ayudarte.
      </p>
    </div>
  );
}
