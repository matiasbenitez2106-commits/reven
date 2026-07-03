import Link from "next/link";
import { redirect } from "next/navigation";
import { ShieldAlert } from "lucide-react";
import { getCurrentDbUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { ListingForm } from "@/components/listings/ListingForm";

export const metadata = { title: "Publicar artículo" };

export default async function PublishPage() {
  // Gate real INTACTO: logueado + verificado (el server re-valida igual).
  const user = await getCurrentDbUser();
  if (!user) redirect("/ingresar?callbackUrl=/publicar");

  if (user.verification !== "VERIFIED") {
    return (
      <div className="mx-auto max-w-xl px-4 py-16">
        <div className="card flex flex-col items-center gap-3 p-8 text-center">
          <ShieldAlert className="h-12 w-12 text-oxido" />
          <h1 className="titulo">verificá tu identidad para publicar</h1>
          <p className="text-sm text-tinta-2">
            Para mantener la comunidad segura, solo las personas verificadas pueden publicar
            artículos. Es rápido.
          </p>
          <Link
            href="/verificacion"
            className="mt-2 rounded-pastilla bg-verde px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-verde-profundo active:scale-[0.97]"
          >
            Verificar mi identidad
          </Link>
        </div>
      </div>
    );
  }

  const categories = await prisma.category.findMany({
    orderBy: { order: "asc" },
    select: { id: true, name: true },
  });

  return (
    <div className="mx-auto max-w-6xl px-4">
      <header className="cabecera-publicar">
        <p className="antetitulo">publicá gratis</p>
        <h1 className="display">
          vendé eso que no <em className="acento acento--verde">usás</em>.
        </h1>
        <div className="cabecera-chips">
          <span className="rounded-pastilla bg-superficie-2 px-3 py-1.5 font-etiqueta text-xs font-semibold uppercase tracking-[0.06em] text-tinta-2">
            0% comisión
          </span>
          <span className="rounded-pastilla bg-superficie-2 px-3 py-1.5 font-etiqueta text-xs font-semibold uppercase tracking-[0.06em] text-tinta-2">
            lo ve gente verificada
          </span>
        </div>
      </header>
      <ListingForm categories={categories} />
    </div>
  );
}
