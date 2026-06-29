"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { ListingCard, type ListingCardItem } from "@/components/listings/ListingCard";
import { SearchFilters } from "@/components/search/SearchFilters";
import { SortSelect } from "@/components/search/SortSelect";

// Búsqueda: lee los filtros de la URL (?q=&category=&...), fetchea /api/listings con
// esos params y reusa SearchFilters/SortSelect/ListingCard de la web.
function BuscarInner() {
  const sp = useSearchParams();
  const qs = sp.toString();
  const q = sp.get("q");
  const [items, setItems] = useState<ListingCardItem[]>([]);
  const [categories, setCategories] = useState<{ slug: string; name: string }[]>([]);
  const [loading, setLoading] = useState(true);

  // Categorías para el filtro (una vez).
  useEffect(() => {
    let active = true;
    fetch("/api/categories")
      .then((r) => (r.ok ? r.json() : { categories: [] }))
      .then((d) => active && setCategories(d.categories ?? []))
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let active = true;
    setLoading(true);
    fetch(`/api/listings${qs ? `?${qs}` : ""}`)
      .then((r) => (r.ok ? r.json() : { items: [] }))
      .then((d) => {
        if (active) {
          setItems(d.items ?? []);
          setLoading(false);
        }
      })
      .catch(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [qs]);

  return (
    <main className="mx-auto max-w-6xl p-4 pb-24">
      <div className="flex items-center justify-between gap-2">
        <h1 className="truncate text-lg font-bold">
          {q ? `Resultados para “${q}”` : "Explorar"}
        </h1>
        <SortSelect />
      </div>

      <div className="mt-3">
        <SearchFilters categories={categories} />
      </div>

      {loading ? (
        <p className="py-8 text-center text-gray-500 dark:text-stone-400">Cargando…</p>
      ) : items.length === 0 ? (
        <p className="py-8 text-center text-gray-500 dark:text-stone-400">
          No encontramos publicaciones con esos filtros.
        </p>
      ) : (
        <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {items.map((item) => (
            <ListingCard key={item.id} item={item} />
          ))}
        </div>
      )}
    </main>
  );
}

export default function Buscar() {
  return (
    <Suspense fallback={<main className="p-4 pb-24 text-gray-500">Cargando…</main>}>
      <BuscarInner />
    </Suspense>
  );
}
