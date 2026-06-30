"use client";

import { useCallback, useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import { Plus, Package, ImageOff, ShieldAlert, ShieldCheck, Sparkles } from "lucide-react";
import { useAuth } from "@mobile/context/AuthProvider";
import { formatPrice, formatRelative } from "@/lib/utils";
import { STATUS_LABELS } from "@/lib/constants";
import { Badge } from "@/components/ui/Badge";

// Shape aplanado que devuelve GET /api/me/listings (image y featured ya resueltos).
type MyListing = {
  id: string;
  title: string;
  price: number;
  image: string | null;
  status: string;
  viewCount: number;
  featured: boolean;
  createdAt: string;
};

function Wrap({ children }: { children: ReactNode }) {
  return (
    <main className="mx-auto max-w-2xl space-y-4 p-4 pb-24">
      <h1 className="text-2xl font-bold">Mis publicaciones</h1>
      {children}
    </main>
  );
}

function Cargando() {
  return (
    <Wrap>
      <p className="py-8 text-center text-gray-500 dark:text-stone-400">Cargando…</p>
    </Wrap>
  );
}

export default function MisPublicacionesPage() {
  const { status, session } = useAuth();
  const [listings, setListings] = useState<MyListing[] | null>(null);
  const [loading, setLoading] = useState(true);

  const load = useCallback(() => {
    setLoading(true);
    fetch("/api/me/listings")
      .then((r) => (r.ok ? r.json() : null))
      .then((d: { listings: MyListing[] } | null) => {
        setListings(d?.listings ?? []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (status === "authenticated") load();
  }, [status, load]);

  if (status === "loading") return <Cargando />;

  if (status === "unauthenticated") {
    return (
      <Wrap>
        <div className="card flex flex-col items-center gap-3 p-12 text-center">
          <ShieldCheck className="h-12 w-12 text-gray-300 dark:text-stone-600" />
          <p className="font-medium">Ingresá para ver tus publicaciones</p>
          <Link href="/ingresar" className="font-medium text-brand-700 dark:text-brand-300">
            Ingresar →
          </Link>
        </div>
      </Wrap>
    );
  }

  if (loading || !listings) return <Cargando />;

  const verified = session?.verification === "VERIFIED";

  return (
    <Wrap>
      <div className="flex justify-end">
        <Link
          href="/publicar"
          className="inline-flex items-center gap-1 rounded-lg bg-brand-600 px-3 py-2 text-sm font-medium text-white hover:bg-brand-700"
        >
          <Plus className="h-4 w-4" /> Publicar
        </Link>
      </div>

      {!verified && (
        <div className="flex items-center gap-2 rounded-lg bg-yellow-50 dark:bg-yellow-950/40 p-3 text-sm text-yellow-800 dark:text-yellow-300">
          <ShieldAlert className="h-4 w-4 shrink-0" />
          <span>
            Verificá tu identidad para poder publicar.{" "}
            <Link href="/cuenta" className="font-medium underline">
              Verificar
            </Link>
          </span>
        </div>
      )}

      {listings.length === 0 ? (
        <div className="card flex flex-col items-center gap-3 p-12 text-center">
          <Package className="h-12 w-12 text-gray-300 dark:text-stone-600" />
          <p className="font-medium">Todavía no publicaste nada</p>
          <p className="text-sm text-gray-500 dark:text-stone-400">Cuando publiques, vas a verlo acá.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {listings.map((l) => (
            <Link
              key={l.id}
              href={`/articulo?id=${l.id}`}
              className="card flex items-center gap-4 p-4 transition hover:bg-surface-hover dark:hover:bg-stone-800"
            >
              <div className="h-20 w-20 shrink-0 overflow-hidden rounded-lg bg-surface-sunken dark:bg-stone-800">
                {l.image ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={l.image} alt={l.title} className="h-full w-full object-cover" />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-gray-300 dark:text-stone-600">
                    <ImageOff className="h-6 w-6" />
                  </div>
                )}
              </div>
              <div className="min-w-0">
                <p className="truncate font-medium">{l.title}</p>
                <p className="text-lg font-bold">{formatPrice(l.price)}</p>
                <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-gray-400 dark:text-stone-500">
                  <Badge color={l.status === "ACTIVE" ? "green" : l.status === "SOLD" ? "gray" : "yellow"}>
                    {(STATUS_LABELS as Record<string, string>)[l.status] ?? l.status}
                  </Badge>
                  {l.featured && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-amber-400 px-1.5 py-0.5 text-[10px] font-semibold text-amber-950">
                      <Sparkles className="h-3 w-3" /> Destacado
                    </span>
                  )}
                  <span>· {formatRelative(l.createdAt)}</span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </Wrap>
  );
}
