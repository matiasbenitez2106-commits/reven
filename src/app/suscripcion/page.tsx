import { redirect } from "next/navigation";
import { CheckCircle, Info, Clock, AlertCircle } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getCurrentDbUser } from "@/lib/auth";
import { activePlan } from "@/lib/subscriptions";
import { isMpConfigured } from "@/lib/mercadopago";
import { SUBSCRIPTION_PLANS, BOOST_PLANS } from "@/lib/constants";
import { PlanCards } from "@/components/subscription/PlanCards";
import { CancelButton } from "@/components/subscription/CancelButton";
import { ProBadge } from "@/components/ProBadge";
import { Aviso } from "@/components/ui/Aviso";
import { Ticket } from "@/components/scrapbook";
import { formatDate, formatRelative } from "@/lib/utils";

export const metadata = { title: "Suscripción de vendedor" };

export default async function SubscriptionPage({
  searchParams,
}: {
  searchParams: { status?: string };
}) {
  const user = await getCurrentDbUser();
  if (!user) redirect("/ingresar");

  const sub = await prisma.subscription.findUnique({ where: { userId: user.id } });
  const plan = activePlan(user.proPlan, user.proUntil);
  const status = searchParams?.status;
  const anio = new Date().getFullYear();

  // Duraciones REALES de los boosts (para el talón del ticket ilustrativo).
  const diasBoosts = Object.values(BOOST_PLANS)
    .map((b) => b.days)
    .sort((a, b) => a - b)
    .join(" · ");

  return (
    <div className="mx-auto max-w-4xl px-4 pb-12">
      <header className="cabecera-publicar">
        <p className="antetitulo">planes — {anio}</p>
        <h1 className="display">
          vendé más, vendé <em className="acento acento--verde">pro</em>.
        </h1>
        <p className="mt-4 max-w-[46ch] text-sm text-tinta-2">
          Más visibilidad y destacados incluidos para vender más rápido.
        </p>
      </header>

      {status === "success" && plan && (
        <Aviso className="mt-2" icon={<CheckCircle className="h-4 w-4" />}>
          ¡Suscripción activada! Ya tenés tus beneficios PRO.
        </Aviso>
      )}
      {status === "pending" && (
        <Aviso neutro className="mt-2" icon={<Clock className="h-4 w-4" />}>
          Estamos confirmando tu pago. Apenas se acredite vas a tener los beneficios PRO (puede
          tardar unos minutos).
        </Aviso>
      )}
      {status === "failure" && (
        <div className="aviso mt-2" style={{ background: "var(--oxido-tinte)", borderColor: "color-mix(in srgb, var(--oxido) 30%, transparent)" }}>
          <AlertCircle className="h-4 w-4 shrink-0 text-oxido-texto" aria-hidden="true" />
          <span>No se pudo completar el pago. Probá de nuevo o usá otro medio de pago.</span>
        </div>
      )}

      {/* Suscripción pendiente de confirmación del pago */}
      {sub && sub.status === "PENDING" && !plan && (
        <div className="card mt-6 flex items-start gap-3 p-5">
          <Clock className="mt-0.5 h-5 w-5 shrink-0 text-oxido" />
          <div>
            <p className="font-semibold">Suscripción pendiente</p>
            <p className="text-sm text-tinta-2">
              Estamos esperando la confirmación del pago de MercadoPago. Apenas se acredite, se
              activan tus beneficios PRO automáticamente.
            </p>
          </div>
        </div>
      )}

      {plan && sub && (
        <div className="card mt-6 p-5">
          <div className="flex items-center gap-2">
            <span className="etiqueta">tu plan</span>
            <ProBadge plan={plan} />
            {sub.status === "CANCELLED" && (
              <span className="rounded-pastilla bg-oxido-tinte px-2.5 py-1 font-etiqueta text-[0.6875rem] font-semibold uppercase tracking-[0.06em] text-oxido-texto">
                Cancelada
              </span>
            )}
          </div>
          <dl className="mt-3 space-y-1 text-sm text-tinta-2">
            <div>
              {sub.status === "CANCELLED" ? "Activa hasta el " : "Se renueva el "}
              <strong className="text-tinta">{formatDate(sub.currentPeriodEnd)}</strong>{" "}
              <span className="text-tinta-3">({formatRelative(sub.currentPeriodEnd)})</span>.
            </div>
            {sub.status === "CANCELLED" && (
              <div>
                Cancelaste la renovación: no se harán más cobros y luego de esa fecha volvés al plan
                gratuito.
              </div>
            )}
            <div>
              Destacados incluidos: <strong className="text-tinta">{sub.boostsUsed}</strong> de{" "}
              <strong className="text-tinta">{sub.boostsIncluded}</strong> usados este mes.
            </div>
            {sub.pendingPlan && sub.status !== "CANCELLED" && (
              <div className="text-verde-texto">
                Cambio programado a <strong>{SUBSCRIPTION_PLANS[sub.pendingPlan].label}</strong> a
                partir del <strong>{formatDate(sub.currentPeriodEnd)}</strong> (no se te cobra ahora).
              </div>
            )}
          </dl>
          {sub.status !== "CANCELLED" && (
            <div className="mt-4">
              <CancelButton />
            </div>
          )}
        </div>
      )}

      <div className="mt-8">
        <PlanCards currentPlan={plan} />
      </div>

      {/* Ticket ilustrativo: así marca trato los destacados (duraciones REALES) */}
      <div className="mt-10 flex flex-wrap items-center gap-4">
        <Ticket titulo="publicación destacada" detalle={`${diasBoosts} días`} />
        <span className="etiqueta">así marca trato tus destacados en el feed</span>
      </div>

      {!isMpConfigured() && (
        <Aviso neutro className="mt-8" icon={<Info className="h-4 w-4" />}>
          <span>
            <strong>Modo demo:</strong> MercadoPago no está configurado, así que la suscripción se
            activa automáticamente para que pruebes el flujo. Con <code>MP_ACCESS_TOKEN</code> se usa
            cobro recurrente real.
          </span>
        </Aviso>
      )}
    </div>
  );
}
