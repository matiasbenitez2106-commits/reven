import { notFound } from "next/navigation";
import { PlanCards } from "@/components/subscription/PlanCards";
import { Ticket } from "@/components/scrapbook";
import { BOOST_PLANS } from "@/lib/constants";

export const metadata = { title: "Pro (dev)", robots: { index: false, follow: false } };

// Muestrario de la piel de planes (precios/beneficios REALES de constants.ts)
// en sus dos estados: sin plan y con plan PRO activo ("tu plan actual").
// El flujo real de /suscripcion (MercadoPago) queda intacto y exige sesión.
// SOLO desarrollo: en producción devuelve 404.
export default function DevProPage() {
  if (process.env.NODE_ENV === "production") notFound();

  const diasBoosts = Object.values(BOOST_PLANS)
    .map((b) => b.days)
    .sort((a, b) => a - b)
    .join(" · ");

  return (
    <div className="mx-auto max-w-4xl space-y-12 px-4 py-8">
      <header>
        <p className="antetitulo">dev — planes (precios y beneficios reales)</p>
        <h1 className="display">
          vendé más, vendé <em className="acento acento--verde">pro</em>.
        </h1>
      </header>

      <section>
        <p className="antetitulo mb-4">estado: sin plan</p>
        <PlanCards currentPlan={null} />
      </section>

      <section>
        <p className="antetitulo mb-4">estado: ya tenés el plan pro</p>
        <PlanCards currentPlan="PRO" />
      </section>

      <div className="flex flex-wrap items-center gap-4">
        <Ticket titulo="publicación destacada" detalle={`${diasBoosts} días`} />
        <span className="etiqueta">así marca trato tus destacados en el feed</span>
      </div>
    </div>
  );
}
