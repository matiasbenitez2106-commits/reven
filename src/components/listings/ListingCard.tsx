import Link from "next/link";
import { MapPin, ImageOff, Sparkles, BadgeCheck, Star } from "lucide-react";
import { formatPrice, formatDistance } from "@/lib/utils";
import { CONDITION_LABELS } from "@/lib/constants";
import { Avatar } from "@/components/ui/Avatar";
import { SaveButton } from "@/components/listings/SaveButton";
import { Condition, SubscriptionPlan } from "@prisma/client";

export interface ListingCardItem {
  id: string;
  title: string;
  price: number;
  image: string | null;
  city: string;
  neighborhood?: string | null;
  condition: Condition;
  distanceKm?: number | null;
  sellerVerified?: boolean;
  featured?: boolean;
  // "Tu álbum": estado inicial del corazón (lo setea cada página con datos reales).
  favorited?: boolean;
  sellerPro?: SubscriptionPlan | null;
  sellerFirstName?: string;
  sellerLastName?: string | null;
  sellerAvatar?: string | null;
  sellerRating?: number | null;
  sellerReviewCount?: number;
}

// `showFeatured` solo lo activan las vistas del DUEÑO (p.ej. "Mis publicaciones").
// Para el resto de los usuarios, una publicación destacada se ordena con prioridad
// pero NO muestra el cartel "Destacado" (no se revela que se pagó por destacarla).
//
// Piel "tarjeta-producto" del prototipo: la foto manda (marco de cartulina 4:5),
// la info es pie de foto editorial. Solo estilos; datos y lógica intactos.
export function ListingCard({
  item,
  showFeatured = false,
}: {
  item: ListingCardItem;
  showFeatured?: boolean;
}) {
  return (
    <Link href={`/articulos/${item.id}`} className="group relative block">
      <div className="relative aspect-[4/5] w-full overflow-hidden rounded-s border-4 border-recorte bg-superficie-2 shadow-tarjeta transition group-hover:shadow-tarjeta-hover">
        {item.image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={item.image}
            alt={item.title}
            loading="lazy"
            className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.03]"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-tinta-3">
            <ImageOff className="h-10 w-10" />
          </div>
        )}
        {showFeatured && item.featured && (
          <span className="absolute left-2 top-2 inline-flex -rotate-2 items-center gap-1 rounded-pastilla bg-kraft px-2 py-0.5 font-etiqueta text-[11px] font-bold uppercase tracking-[0.06em] text-kraft-tinta shadow-sticker">
            <Sparkles className="h-3.5 w-3.5" /> Destacado
          </span>
        )}
        {/* "Tu álbum": el corazón pega un sticker de vinilo (persistencia real) */}
        <SaveButton listingId={item.id} initialFavorited={item.favorited ?? false} variant="icon" />
      </div>
      <div className="px-0.5 pt-3">
        {/* Precio: dato duro → condensada, el elemento más fuerte del pie */}
        <p className="font-etiqueta text-[1.0625rem] font-bold text-tinta">
          {formatPrice(item.price)}
        </p>

        {/* Título */}
        <h3 className="mt-0.5 line-clamp-1 text-sm font-medium leading-snug text-tinta group-hover:underline group-hover:underline-offset-[3px]">
          {item.title}
        </h3>

        {/* Vendedor: avatar + nombre corto + verificado (toque social) */}
        {item.sellerFirstName && (
          <div className="mt-1.5 flex items-center gap-1.5">
            <Avatar
              firstName={item.sellerFirstName}
              lastName={item.sellerLastName ?? undefined}
              src={item.sellerAvatar}
              size={20}
            />
            <span className="min-w-0 truncate text-xs text-tinta-2">
              {item.sellerFirstName}
              {item.sellerLastName ? ` ${item.sellerLastName.charAt(0)}.` : ""}
            </span>
            {item.sellerVerified && <BadgeCheck className="h-3.5 w-3.5 shrink-0 text-verde" />}
            {/* Reputación: solo si el vendedor tiene reseñas (si no, no ensucia). */}
            {item.sellerReviewCount ? (
              <span className="ml-auto flex shrink-0 items-center gap-0.5 font-etiqueta text-[11px] text-tinta-2">
                <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                {(item.sellerRating ?? 0).toLocaleString("es-AR", {
                  minimumFractionDigits: 1,
                  maximumFractionDigits: 1,
                })}
                <span className="text-tinta-2">({item.sellerReviewCount})</span>
              </span>
            ) : null}
          </div>
        )}

        {/* Meta: ubicación + distancia + condición (jerarquía más tenue) */}
        <div className="mt-1.5 flex items-center gap-2 text-[11px] text-tinta-2">
          <span className="flex min-w-0 flex-1 items-center gap-1">
            <MapPin className="h-3.5 w-3.5 shrink-0" />
            <span className="truncate">
              {item.neighborhood ? `${item.neighborhood}, ` : ""}
              {item.city}
            </span>
            {item.distanceKm != null && (
              <span className="shrink-0">· {formatDistance(item.distanceKm)}</span>
            )}
          </span>
          <span className="shrink-0 rounded-pastilla bg-superficie-2 px-1.5 py-0.5 font-etiqueta uppercase tracking-[0.05em]">
            {CONDITION_LABELS[item.condition]}
          </span>
        </div>
      </div>
    </Link>
  );
}
