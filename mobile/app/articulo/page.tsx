"use client";

import { Suspense, useCallback, useEffect, useState, type ReactNode } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { Tag, MapPin, CalendarDays } from "lucide-react";
import type { VerificationStatus, ListingStatus } from "@prisma/client";
import { useAuth } from "@mobile/context/AuthProvider";
import { formatPrice, formatRelative, hideContactInfo } from "@/lib/utils";
import { CONDITION_LABELS } from "@/lib/constants";
import { Gallery } from "@/components/listings/Gallery";
import { Avatar } from "@/components/ui/Avatar";
import { Stars } from "@/components/ui/Stars";
import { VerificationBadge } from "@/components/VerificationBadge";
import { TrustMeta } from "@/components/TrustMeta";
import { MakeOfferButton } from "@/components/listings/MakeOfferButton";
import { ContactSellerButton } from "@/components/chat/ContactSellerButton";
import { BuyerOfferStatus, type BuyerOffer } from "@/components/listings/BuyerOfferStatus";
import { ReviewAction, type MyReview } from "@/components/listings/ReviewAction";
import { ReportButton } from "@/components/listings/ReportButton";
import { ViewTracker } from "@/components/listings/ViewTracker";
import { ListingOwnerActions, type OwnerBuyer } from "@/components/listings/ListingOwnerActions";

type Detail = {
  id: string;
  title: string;
  description: string;
  price: number;
  condition: string;
  city: string;
  neighborhood: string | null;
  status: string;
  createdAt: string;
  sellerId: string;
  images: { url: string }[];
  category: { name: string };
  seller: {
    id: string;
    firstName: string;
    lastName: string;
    verification: VerificationStatus;
    avatarUrl: string | null;
    createdAt: string;
    rating: number | null;
    reviewCount: number;
    soldCount: number;
    activeCount: number;
  };
  myOffer: BuyerOffer | null;
  reviewTarget: { targetId: string; targetRole: "SELLER" | "BUYER" } | null;
  myReview: MyReview | null;
};

function Msg({ children }: { children: ReactNode }) {
  return <main className="mx-auto max-w-2xl p-6 pb-24 text-center text-gray-500 dark:text-stone-400">{children}</main>;
}

function DetalleInner() {
  const id = useSearchParams().get("id");
  const router = useRouter();
  const { session } = useAuth();
  const [d, setD] = useState<Detail | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [buyers, setBuyers] = useState<OwnerBuyer[]>([]);

  const load = useCallback(() => {
    if (!id) return;
    fetch(`/api/listings/${id}`)
      .then((r) => {
        if (r.status === 404) {
          setNotFound(true);
          return null;
        }
        return r.ok ? r.json() : null;
      })
      .then((data: Detail | null) => {
        if (data) setD(data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  // Compradores para "marcar vendido" (solo dueño, y si no está vendida). Usa la MISMA
  // fuente que valida el PATCH server-side: así el comprador de una oferta aceptada
  // (aunque nunca haya chateado) aparece en el modal y el server lo acepta.
  useEffect(() => {
    if (!d) return;
    const owner = session?.id === d.sellerId;
    if (!owner || d.status === "SOLD") {
      setBuyers([]);
      return;
    }
    let active = true;
    fetch(`/api/listings/${d.id}/buyers`)
      .then((r) => (r.ok ? r.json() : { buyers: [] }))
      .then((res) => active && setBuyers(res.buyers ?? []))
      .catch(() => active && setBuyers([]));
    return () => {
      active = false;
    };
  }, [d, session?.id]);

  if (!id) return <Msg>Falta la publicación.</Msg>;
  if (loading) return <Msg>Cargando…</Msg>;
  if (notFound || !d) return <Msg>No encontramos esta publicación.</Msg>;

  const isOwner = session?.id === d.sellerId;
  const conditionLabel = (CONDITION_LABELS as Record<string, string>)[d.condition] ?? d.condition;

  return (
    <main className="mx-auto max-w-2xl p-4 pb-24">
      <ViewTracker listingId={d.id} />

      {d.status === "SOLD" && (
        <div className="mb-3 rounded-lg bg-gray-900 px-3 py-2 text-center text-sm font-semibold text-white">VENDIDO</div>
      )}
      {d.status === "RESERVED" && (
        <div className="mb-3 rounded-lg bg-amber-500 px-3 py-2 text-center text-sm font-semibold text-white">RESERVADA</div>
      )}

      <Gallery images={d.images} title={d.title} />

      <span className="mt-4 block text-xs font-medium uppercase tracking-wide text-brand-700 dark:text-brand-300">
        {d.category.name}
      </span>
      <h1 className="mt-1 text-2xl font-bold">{d.title}</h1>
      <p className="mt-1 text-3xl font-extrabold">{formatPrice(d.price)}</p>

      <div className="mt-4 flex flex-wrap gap-2 text-sm">
        <span className="inline-flex items-center gap-1 rounded-full bg-surface-sunken dark:bg-stone-800 px-3 py-1">
          <Tag className="h-4 w-4 text-gray-500 dark:text-stone-400" /> {conditionLabel}
        </span>
        <span className="inline-flex items-center gap-1 rounded-full bg-surface-sunken dark:bg-stone-800 px-3 py-1">
          <MapPin className="h-4 w-4 text-gray-500 dark:text-stone-400" />
          {d.neighborhood ? `${d.neighborhood}, ` : ""}
          {d.city}
        </span>
      </div>

      <p className="mt-3 flex items-center gap-1 text-xs text-gray-400 dark:text-stone-500">
        <CalendarDays className="h-3.5 w-3.5" /> Publicado {formatRelative(d.createdAt)}
      </p>

      {/* Acciones */}
      <div className="mt-6 space-y-3">
        {isOwner ? (
          <ListingOwnerActions
            listingId={d.id}
            status={d.status as ListingStatus}
            buyers={buyers}
            onDone={load}
            onDeleted={() => router.push("/mis-publicaciones")}
          />
        ) : (
          <>
            {d.status === "ACTIVE" ? (
              <>
                <ContactSellerButton
                  listingId={d.id}
                  sellerId={d.sellerId}
                  onDone={(cid) => router.push(`/chat?id=${cid}`)}
                />
                {session && (!d.myOffer || d.myOffer.status !== "PENDING") && (
                  <MakeOfferButton listingId={d.id} onDone={load} />
                )}
              </>
            ) : (
              <p className="rounded-lg bg-surface-sunken dark:bg-stone-800 p-3 text-sm text-gray-500 dark:text-stone-400">
                {d.status === "RESERVED" ? "Esta publicación está reservada." : "No disponible para contacto."}
              </p>
            )}
            {d.myOffer && <BuyerOfferStatus offer={d.myOffer} />}
          </>
        )}

        {d.reviewTarget && (
          <ReviewAction
            listingId={d.id}
            initialReview={d.myReview}
            ctaLabel={d.reviewTarget.targetRole === "SELLER" ? "Calificar al vendedor" : "Calificar al comprador"}
            onDone={load}
          />
        )}
      </div>

      {/* Vendedor */}
      <Link
        href={`/usuarios/${d.seller.id}`}
        className="card mt-6 block p-4 transition hover:bg-surface-hover dark:hover:bg-stone-800"
      >
        <p className="mb-2 text-xs font-medium uppercase tracking-wide text-gray-400 dark:text-stone-500">Vendedor</p>
        <div className="flex items-center gap-3">
          <Avatar firstName={d.seller.firstName} lastName={d.seller.lastName} src={d.seller.avatarUrl} size={44} />
          <div className="min-w-0">
            <p className="font-medium">
              {d.seller.firstName} {d.seller.lastName}
            </p>
            <div className="mt-0.5">
              <VerificationBadge status={d.seller.verification} />
            </div>
            {d.seller.reviewCount > 0 && (
              <div className="mt-1 flex items-center gap-1.5 text-xs">
                <Stars value={Math.round(d.seller.rating ?? 0)} size={13} />
                <span className="font-semibold text-gray-600 dark:text-stone-300">
                  {(d.seller.rating ?? 0).toFixed(1)}
                </span>
                <span className="text-gray-400 dark:text-stone-500">
                  · {d.seller.reviewCount} {d.seller.reviewCount === 1 ? "reseña" : "reseñas"}
                </span>
              </div>
            )}
            <TrustMeta createdAt={d.seller.createdAt} salesCount={d.seller.soldCount} className="mt-1" />
          </div>
        </div>
      </Link>

      {/* Descripción (contacto enmascarado, igual que la web). */}
      <div className="card mt-6 p-4">
        <h2 className="mb-2 font-semibold">Descripción</h2>
        <p className="whitespace-pre-wrap break-words text-sm text-gray-700 dark:text-stone-200">
          {hideContactInfo(d.description)}
        </p>
      </div>

      {!isOwner && (
        <div className="mt-4">
          <ReportButton listingId={d.id} />
        </div>
      )}
    </main>
  );
}

export default function ArticuloPage() {
  return (
    <Suspense fallback={<Msg>Cargando…</Msg>}>
      <DetalleInner />
    </Suspense>
  );
}
