"use client";

import { useEffect, useState } from "react";
import { ListingCard, type ListingCardItem } from "@/components/listings/ListingCard";
import { HomeSearch } from "@/components/search/HomeSearch";

// Home de la app. Client-rendered: fetchea las publicaciones recientes (vía el
// fetch-shim → apptrato.com) y las pinta con el ListingCard reusado de la web.
export default function Home() {
  const [items, setItems] = useState<ListingCardItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    fetch("/api/listings")
      .then((r) => (r.ok ? r.json() : { items: [] }))
      .then((d) => {
        if (active) {
          setItems(d.items ?? []);
          setLoading(false);
        }
      })
      .catch(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, []);

  return (
    <main className="mx-auto max-w-6xl p-4 pb-24">
      <HomeSearch />

      <h2 className="mb-3 mt-6 text-lg font-bold">Publicaciones recientes</h2>
      {loading ? (
        <p className="py-8 text-center text-gray-500 dark:text-stone-400">Cargando…</p>
      ) : items.length === 0 ? (
        <p className="py-8 text-center text-gray-500 dark:text-stone-400">
          Todavía no hay publicaciones.
        </p>
      ) : (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {items.map((item) => (
            <ListingCard key={item.id} item={item} />
          ))}
        </div>
      )}
    </main>
  );
}
