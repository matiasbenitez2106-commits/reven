"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Search } from "lucide-react";

export function HomeSearch() {
  const router = useRouter();
  const [q, setQ] = useState("");

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const value = q.trim();
    router.push(value ? `/buscar?q=${encodeURIComponent(value)}` : "/buscar");
  }

  return (
    <form onSubmit={onSubmit} className="relative mx-auto mt-6 max-w-xl">
      <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-tinta-3" />
      <input
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder="¿Qué estás buscando? Ej: iPhone, bici, sillón..."
        className="h-14 w-full rounded-pastilla border border-linea bg-superficie pl-12 pr-28 text-base text-tinta outline-none transition placeholder:text-tinta-3 focus:border-verde focus:shadow-[0_0_0_3px_color-mix(in_srgb,var(--verde)_20%,transparent)]"
      />
      <button
        type="submit"
        className="absolute right-2 top-1/2 -translate-y-1/2 rounded-pastilla bg-verde px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-verde-profundo active:scale-[0.97]"
      >
        Buscar
      </button>
    </form>
  );
}
