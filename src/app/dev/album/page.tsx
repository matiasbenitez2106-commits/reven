"use client";

import { notFound } from "next/navigation";
import { SessionProvider } from "next-auth/react";
import { ListingCard, type ListingCardItem } from "@/components/listings/ListingCard";
import { Nota, Estrella } from "@/components/scrapbook";

// Muestrario de "tu álbum" (Fase 7): las tarjetas REALES con su SaveButton
// real, dentro de un SessionProvider con sesión simulada para que el toggle
// ejecute su camino completo (el fetch se stubbea desde el preview para la
// evidencia; contra la API real sin cookie daría 401 y no cambia estado).
// SOLO desarrollo: en producción devuelve 404.
const sesionDemo = {
  user: { id: "demo", name: "Demo", email: "demo@demo" },
  expires: "2099-01-01T00:00:00.000Z",
} as never;

const items: ListingCardItem[] = [
  {
    id: "demo-silla",
    title: "silla escandinava negra",
    price: 80000,
    image: "/recortes/silla.png",
    city: "Rosario",
    condition: "VERY_GOOD",
    favorited: false,
  },
  {
    id: "demo-bici",
    title: "bici rodado 29",
    price: 320000,
    image: "/recortes/bici.png",
    city: "La Plata",
    condition: "GOOD",
    favorited: true, // ya pegada: estado "sacar del álbum"
  },
];

export default function DevAlbumPage() {
  if (process.env.NODE_ENV === "production") notFound();

  // refetchOnWindowFocus apagado: si no, el provider re-consulta la sesión
  // real (null) al recuperar foco y pisa la simulada a mitad de la demo.
  return (
    <SessionProvider session={sesionDemo} refetchOnWindowFocus={false}>
      <div className="mx-auto max-w-4xl space-y-12 px-4 py-8">
        <header>
          <p className="antetitulo">dev — tu álbum (sesión simulada, fetch stubbeado)</p>
          <h1 className="titulo mt-2">el corazón pega stickers</h1>
          <p className="mt-1 text-sm text-tinta-2">
            Izquierda: sin guardar. Derecha: ya pegada (estado inicial favorited).
          </p>
        </header>

        <div className="grilla-productos grid max-w-lg grid-cols-2 gap-6">
          {items.map((item) => (
            <ListingCard key={item.id} item={item} />
          ))}
        </div>

        {/* El vacío de /favoritos ("tu álbum está esperando su primera foto") */}
        <section>
          <p className="antetitulo">así se ve /favoritos vacío</p>
          <div className="mt-4">
            <p className="display">
              tu <em className="acento acento--oxido">álbum</em>
              <Estrella variante="garabato" chica className="ml-3 inline-block align-middle" />
            </p>
            <Nota className="mt-5 max-w-[17rem]" rot="-1.5deg">
              <p className="etiqueta mb-1" style={{ color: "var(--tinta-nota)" }}>
                página en blanco
              </p>
              <p className="font-semibold leading-snug">
                tu álbum está esperando su primera foto: tocá el corazón en una publicación y se
                pega acá.
              </p>
            </Nota>
          </div>
        </section>
      </div>
    </SessionProvider>
  );
}
