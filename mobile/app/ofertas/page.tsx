"use client";

import { useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import { Tag, Star } from "lucide-react";
import { useAuth } from "@mobile/context/AuthProvider";
import { Avatar } from "@/components/ui/Avatar";
import { OFFER_STATUS_LABELS } from "@/lib/constants";
import { formatPrice, formatRelative } from "@/lib/utils";

type Offer = {
  id: string;
  amount: number;
  status: string;
  message: string | null;
  createdAt: string;
  proposer: "BUYER" | "SELLER";
  buyer: { id: string; name: string; avatarUrl: string | null; rating: { rating: number; count: number } | null };
  listing: { id: string; title: string };
  conversationId: string | null;
};

function Wrap({ children }: { children: ReactNode }) {
  return (
    <main className="mx-auto max-w-3xl p-4 pb-24">
      <h1 className="mb-4 text-2xl font-bold">Ofertas recibidas</h1>
      {children}
    </main>
  );
}

export default function OfertasPage() {
  const { status } = useAuth();
  const [offers, setOffers] = useState<Offer[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (status !== "authenticated") return;
    let active = true;
    fetch("/api/offers")
      .then((r) => (r.ok ? r.json() : { offers: [] }))
      .then((d) => {
        if (active) {
          setOffers(d.offers ?? []);
          setLoading(false);
        }
      })
      .catch(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, [status]);

  if (status === "loading") {
    return <Wrap><p className="py-8 text-center text-gray-500 dark:text-stone-400">Cargando…</p></Wrap>;
  }
  if (status === "unauthenticated") {
    return (
      <Wrap>
        <div className="card flex flex-col items-center gap-3 p-12 text-center">
          <Tag className="h-10 w-10 text-gray-300 dark:text-stone-600" />
          <p className="font-medium">Ingresá para ver tus ofertas</p>
          <Link href="/ingresar" className="font-medium text-brand-700 dark:text-brand-300">Ingresar →</Link>
        </div>
      </Wrap>
    );
  }

  if (loading) {
    return <Wrap><p className="py-8 text-center text-gray-500 dark:text-stone-400">Cargando…</p></Wrap>;
  }
  if (offers.length === 0) {
    return (
      <Wrap>
        <div className="card flex flex-col items-center gap-2 p-12 text-center text-gray-500 dark:text-stone-400">
          <Tag className="h-10 w-10 text-gray-300 dark:text-stone-600" />
          <p>Todavía no recibiste ofertas.</p>
        </div>
      </Wrap>
    );
  }

  return (
    <Wrap>
      <div className="space-y-3">
        {offers.map((o) => {
          const [firstName, ...rest] = o.buyer.name.split(" ");
          // Resumen clickeable: la acción se hace en el card de la oferta dentro del chat.
          const inner = (
            <div className="flex items-center gap-3">
              <Avatar firstName={firstName} lastName={rest.join(" ")} src={o.buyer.avatarUrl} size={36} />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium">{o.listing.title}</p>
                <p className="flex flex-wrap items-center gap-x-1.5 text-xs text-gray-500 dark:text-stone-400">
                  <span>{o.buyer.name}</span>
                  {o.buyer.rating && (
                    <span className="inline-flex items-center gap-0.5 text-gray-600 dark:text-stone-300">
                      <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                      {o.buyer.rating.rating.toLocaleString("es-AR", { minimumFractionDigits: 1, maximumFractionDigits: 1 })}
                      <span className="text-gray-400 dark:text-stone-500">({o.buyer.rating.count})</span>
                    </span>
                  )}
                  <span>· {formatRelative(o.createdAt)}</span>
                  {o.proposer === "SELLER" ? <span>· tu contraoferta</span> : null}
                </p>
                {o.message && (
                  <p className="mt-1 truncate text-xs text-gray-600 dark:text-stone-300">“{o.message}”</p>
                )}
              </div>
              <div className="shrink-0 text-right">
                <p className="text-lg font-bold">{formatPrice(o.amount)}</p>
                <span className="rounded bg-surface-sunken dark:bg-stone-800 px-1.5 py-0.5 text-[11px] font-semibold">
                  {(OFFER_STATUS_LABELS as Record<string, string>)[o.status] ?? o.status}
                </span>
              </div>
            </div>
          );

          return o.conversationId ? (
            <Link
              key={o.id}
              href={`/mensajes/${o.conversationId}`}
              className="card block p-4 transition hover:border-brand-200 hover:bg-surface-hover dark:hover:border-stone-700 dark:hover:bg-stone-800"
            >
              {inner}
            </Link>
          ) : (
            <div key={o.id} className="card p-4">
              {inner}
            </div>
          );
        })}
      </div>
    </Wrap>
  );
}
