"use client";

import { useState } from "react";
import { PaymentType } from "@prisma/client";
import { Sparkles, Loader2, AlertCircle } from "lucide-react";
import { BOOST_PLANS } from "@/lib/constants";
import { formatPrice } from "@/lib/utils";

const ORDER: PaymentType[] = ["BOOST_3", "FEATURED_7", "FEATURED_14"];

export function BoostPlans({ listingId }: { listingId: string }) {
  const [loading, setLoading] = useState<PaymentType | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function choose(type: PaymentType) {
    setLoading(type);
    setError(null);
    try {
      const res = await fetch("/api/payments/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ listingId, type }),
      });
      if (!res.ok) {
        const j = await res.json().catch(() => ({}));
        throw new Error(j.error || "No se pudo iniciar el pago.");
      }
      const j = await res.json();
      window.location.href = j.redirectUrl;
    } catch (e) {
      setError(e instanceof Error ? e.message : "Error inesperado.");
      setLoading(null);
    }
  }

  return (
    <div>
      {error && (
        <div className="aviso mb-4" style={{ background: "var(--oxido-tinte)", borderColor: "color-mix(in srgb, var(--oxido) 30%, transparent)" }}>
          <AlertCircle className="h-4 w-4 shrink-0 text-oxido-texto" aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}
      {/* Piel "boosts" (precios y días REALES de constants.ts; pago intacto) */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {ORDER.map((type) => {
          const plan = BOOST_PLANS[type];
          const highlight = type === "FEATURED_7";
          return (
            <div
              key={type}
              className={`card relative flex flex-col p-5 ${highlight ? "border-2 border-tinta" : ""}`}
            >
              {highlight && (
                <span className="absolute -top-2.5 right-4 rounded-pastilla bg-verde-tinte px-2.5 py-1 font-etiqueta text-[0.6875rem] font-semibold uppercase tracking-[0.06em] text-verde-texto">
                  el más elegido
                </span>
              )}
              <div className="flex items-center gap-2">
                <Sparkles className="h-5 w-5 text-oxido" />
                <h3 className="font-semibold lowercase">{plan.label.toLowerCase()}</h3>
              </div>
              <p className="mt-2 font-etiqueta text-2xl font-bold">{formatPrice(plan.price)}</p>
              <p className="mt-1 flex-1 text-sm text-tinta-2">{plan.description}</p>
              <button
                onClick={() => choose(type)}
                disabled={loading !== null}
                className="mt-4 inline-flex h-10 items-center justify-center gap-2 rounded-pastilla bg-verde px-4 text-sm font-semibold text-white transition hover:bg-verde-profundo active:scale-[0.97] disabled:pointer-events-none disabled:opacity-45"
              >
                {loading === type ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
                Destacar {plan.days} días
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
