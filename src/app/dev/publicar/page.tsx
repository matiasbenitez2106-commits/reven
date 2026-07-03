import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { ListingForm } from "@/components/listings/ListingForm";

export const metadata = { title: "Publicar (dev)", robots: { index: false, follow: false } };

// Muestrario interno del FORM de publicar (piel scrapbook) sin pasar por el
// gate de sesión/verificación — el gate real de /publicar queda intacto.
// SOLO desarrollo: en producción devuelve 404.
export default async function DevPublicarPage() {
  if (process.env.NODE_ENV === "production") notFound();

  const categories = await prisma.category.findMany({
    orderBy: { order: "asc" },
    select: { id: true, name: true },
  });

  return (
    <div className="mx-auto max-w-6xl px-4">
      <header className="cabecera-publicar">
        <p className="antetitulo">dev — piel del form (el submit real exige sesión)</p>
        <h1 className="display">
          vendé eso que no <em className="acento acento--verde">usás</em>.
        </h1>
      </header>
      <ListingForm categories={categories} />
    </div>
  );
}
