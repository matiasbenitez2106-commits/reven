"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { SubscriptionPlan } from "@prisma/client";
import { Check, Loader2, AlertCircle, CalendarClock } from "lucide-react";
import { SUBSCRIPTION_PLANS } from "@/lib/constants";
import { formatPrice, cn } from "@/lib/utils";
import { Sticker } from "@/components/ui/Sticker";
import { Colgante } from "@/components/scrapbook";

const ORDER: SubscriptionPlan[] = ["PRO", "PRO_PLUS"];

// Piel "planes" del prototipo: precios como colgantes, stickers de plan y el
// PRO+ como protagonista. Los PRECIOS y BENEFICIOS salen de constants.ts
// (los reales) y el flujo de suscripción/MercadoPago no se toca.
export function PlanCards({ currentPlan }: { currentPlan: SubscriptionPlan | null }) {
  const router = useRouter();
  const [loading, setLoading] = useState<SubscriptionPlan | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  async function subscribe(plan: SubscriptionPlan) {
    setLoading(plan);
    setError(null);
    setNotice(null);
    try {
      const res = await fetch("/api/subscriptions/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ plan }),
      });
      if (!res.ok) {
        const j = await res.json().catch(() => ({}));
        throw new Error(j.error || "No se pudo iniciar la suscripción.");
      }
      const j = await res.json();
      // Flujo de cobro nuevo → redirige a MercadoPago.
      if (j.redirectUrl) {
        window.location.href = j.redirectUrl;
        return;
      }
      // Cambio de plan programado / ya activo: no hay cobro, mostramos aviso.
      setLoading(null);
      setNotice(j.message || "Listo.");
      router.refresh();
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
      {notice && (
        <div className="aviso mb-4">
          <CalendarClock className="h-4 w-4 shrink-0 text-verde-texto" aria-hidden="true" />
          <span>{notice}</span>
        </div>
      )}
      <div className="grid grid-cols-1 items-start gap-5 pt-3 sm:grid-cols-3">
        {/* Plan gratuito: existe de verdad — es el punto de partida de todos */}
        <div className="card relative flex flex-col p-5">
          <h3 className="titulo lowercase">trato</h3>
          <div className="mt-4 pl-6">
            <Colgante rot="-3deg">
              <span className="font-etiqueta text-lg font-bold">$ 0</span>
            </Colgante>
          </div>
          <p className="mt-1 text-right font-etiqueta text-xs uppercase tracking-[0.06em] text-tinta-2">
            para siempre
          </p>
          <ul className="mt-4 flex-1 space-y-2 text-sm text-tinta-2">
            <li className="flex items-start gap-2">
              <Check className="mt-0.5 h-4 w-4 shrink-0 text-verde-texto" /> Publicá y vendé gratis, sin comisiones
            </li>
            <li className="flex items-start gap-2">
              <Check className="mt-0.5 h-4 w-4 shrink-0 text-verde-texto" /> Chat y ofertas con gente verificada
            </li>
          </ul>
          <div
            className={cn(
              "mt-5 inline-flex h-10 items-center justify-center rounded-pastilla border border-linea px-4 font-etiqueta text-xs font-semibold uppercase tracking-[0.06em]",
              currentPlan === null ? "text-verde-texto" : "text-tinta-3"
            )}
          >
            {currentPlan === null ? "tu plan actual" : "el plan de arranque"}
          </div>
        </div>

        {ORDER.map((plan) => {
          const cfg = SUBSCRIPTION_PLANS[plan];
          const isCurrent = currentPlan === plan;
          const highlight = plan === "PRO_PLUS";
          return (
            <div
              key={plan}
              className={cn(
                "card relative flex flex-col p-5",
                highlight && "border-2 border-tinta sm:-mt-3"
              )}
            >
              <div className="absolute -top-3 left-4">
                <Sticker kind={highlight ? "pro-plus" : "pro"}>{cfg.label.toLowerCase()}</Sticker>
              </div>
              {isCurrent && (
                <span className="absolute -top-2.5 right-4 rounded-pastilla bg-verde-tinte px-2.5 py-1 font-etiqueta text-[0.6875rem] font-semibold uppercase tracking-[0.06em] text-verde-texto">
                  tu plan actual
                </span>
              )}
              <h3 className="titulo lowercase">{cfg.label.toLowerCase()}</h3>
              <div className="mt-4 pl-6">
                <Colgante rot={highlight ? "2.5deg" : "-3deg"}>
                  <span className="font-etiqueta text-lg font-bold">{formatPrice(cfg.price)}</span>
                </Colgante>
              </div>
              <p className="mt-1 text-right font-etiqueta text-xs uppercase tracking-[0.06em] text-tinta-2">
                por mes
              </p>
              <ul className="mt-4 flex-1 space-y-2 text-sm text-tinta-2">
                {cfg.perks.map((perk) => (
                  <li key={perk} className="flex items-start gap-2">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-verde-texto" /> {perk}
                  </li>
                ))}
              </ul>
              <button
                onClick={() => subscribe(plan)}
                disabled={loading !== null || isCurrent}
                className={cn(
                  "mt-5 inline-flex h-10 items-center justify-center gap-2 rounded-pastilla px-4 text-sm font-semibold text-white transition active:scale-[0.97] disabled:pointer-events-none disabled:opacity-45",
                  highlight ? "bg-tinta text-papel hover:shadow-tarjeta-hover" : "bg-verde hover:bg-verde-profundo"
                )}
              >
                {loading === plan ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
                {isCurrent ? "Tu plan actual" : currentPlan ? `Cambiar a ${cfg.label}` : "Suscribirme"}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
