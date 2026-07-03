import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { MapPin, Tag, Eye, Heart, MessageCircle, Crown, Lock } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { Gallery } from "@/components/listings/Gallery";
import { ListingOwnerActions } from "@/components/listings/ListingOwnerActions";
import { ContactSellerButton } from "@/components/chat/ContactSellerButton";
import { SaveButton } from "@/components/listings/SaveButton";
import { LocationMap } from "@/components/listings/LocationMap";
import { ViewTracker } from "@/components/listings/ViewTracker";
import { ReportButton } from "@/components/listings/ReportButton";
import { ReviewAction } from "@/components/listings/ReviewAction";
import { MakeOfferButton } from "@/components/listings/MakeOfferButton";
import { BuyerOfferStatus, type BuyerOffer } from "@/components/listings/BuyerOfferStatus";
import { ListingCard, type ListingCardItem } from "@/components/listings/ListingCard";
import { Avatar } from "@/components/ui/Avatar";
import { Stars } from "@/components/ui/Stars";
import { Sticker } from "@/components/ui/Sticker";
import { Aviso } from "@/components/ui/Aviso";
import { VerificationBadge } from "@/components/VerificationBadge";
import { ProBadge } from "@/components/ProBadge";
import { TrustMeta } from "@/components/TrustMeta";
import { CintaWashi, Colgante, Destello, Estampilla, Flor } from "@/components/scrapbook";
import { activePlan } from "@/lib/subscriptions";
import { getListingBuyers, reviewTargetFor } from "@/lib/listings";
import { geocode } from "@/lib/geo";
import { formatPrice, formatRelative, hideContactInfo } from "@/lib/utils";
import { CONDITION_LABELS } from "@/lib/constants";

export async function generateMetadata({
  params,
}: {
  params: { id: string };
}): Promise<Metadata> {
  const l = await prisma.listing.findUnique({
    where: { id: params.id },
    select: {
      title: true,
      price: true,
      city: true,
      condition: true,
      status: true,
      images: { orderBy: { position: "asc" }, take: 1, select: { url: true } },
    },
  });
  if (!l || l.status === "DELETED") return { title: "Artículo" };

  const desc = `${formatPrice(Number(l.price))} · ${CONDITION_LABELS[l.condition]} · ${l.city}`;
  const img = l.images[0]?.url;
  return {
    title: l.title,
    description: desc,
    openGraph: {
      type: "website",
      url: `/articulos/${params.id}`,
      title: l.title,
      description: desc,
      images: img ? [{ url: img }] : undefined,
    },
    twitter: {
      card: "summary_large_image",
      title: l.title,
      description: desc,
      images: img ? [img] : undefined,
    },
  };
}

export default async function ListingDetailPage({ params }: { params: { id: string } }) {
  const listing = await prisma.listing.findUnique({
    where: { id: params.id },
    include: {
      images: { orderBy: { position: "asc" } },
      category: true,
      seller: {
        select: {
          id: true,
          firstName: true,
          lastName: true,
          verification: true,
          city: true,
          province: true,
          avatarUrl: true,
          createdAt: true,
          proPlan: true,
          proUntil: true,
        },
      },
    },
  });

  if (!listing || listing.status === "DELETED") notFound();

  const user = await getCurrentUser();
  const isOwner = user?.id === listing.sellerId;
  const price = Number(listing.price);

  let favorited = false;
  if (user && !isOwner) {
    const f = await prisma.favorite.findUnique({
      where: { userId_listingId: { userId: user.id, listingId: listing.id } },
      select: { id: true },
    });
    favorited = !!f;
  }

  // Inventario activo + ventas concretadas (señal de confianza), en paralelo.
  const [sellerActiveCount, sellerSoldCount] = await Promise.all([
    prisma.listing.count({ where: { sellerId: listing.sellerId, status: "ACTIVE" } }),
    prisma.listing.count({ where: { sellerId: listing.sellerId, status: "SOLD" } }),
  ]);
  const sellerPlan = activePlan(listing.seller.proPlan, listing.seller.proUntil);

  // Reputación del vendedor (promedio + conteo) para mostrar en su tarjeta.
  const sellerReviews = await prisma.review.aggregate({
    where: { targetId: listing.seller.id },
    _avg: { rating: true },
    _count: true,
  });
  const sellerAvg = sellerReviews._avg.rating ?? 0;
  const sellerReviewCount = sellerReviews._count;

  // Si la publicación no tiene coordenadas (geocoding falló al crearla), las
  // calculamos al vuelo para que el mapa de la zona aproximada se muestre igual.
  let mapLat = listing.latitude;
  let mapLng = listing.longitude;
  if (mapLat == null || mapLng == null) {
    try {
      const g = await geocode(
        `${listing.neighborhood ? listing.neighborhood + ", " : ""}${listing.city}, ${listing.province}`
      );
      if (g) {
        mapLat = g.lat;
        mapLng = g.lng;
      }
    } catch {
      /* sin coordenadas: LocationMap muestra el cartel de zona */
    }
  }

  // Estadísticas: solo para el dueño con plan PRO+
  let stats: { views: number; favs: number; contacts: number } | null = null;
  if (isOwner && sellerPlan === "PRO_PLUS") {
    const [favs, contacts] = await Promise.all([
      prisma.favorite.count({ where: { listingId: listing.id } }),
      prisma.conversation.count({ where: { listingId: listing.id } }),
    ]);
    stats = { views: listing.viewCount, favs, contacts };
  }

  // Candidatos a comprador (los que escribieron por la publicación). Solo se
  // calcula para el dueño y mientras no esté vendida (es cuando se elige).
  const buyers =
    isOwner && listing.status !== "SOLD" ? await getListingBuyers(listing.id) : [];

  // ¿El usuario es parte de una venta cerrada? Entonces puede calificar a la otra
  // parte (comprador→vendedor o vendedor→comprador). El target lo deriva reviewTargetFor.
  const reviewTarget = user
    ? reviewTargetFor(
        { sellerId: listing.sellerId, status: listing.status, soldToId: listing.soldToId },
        user.id
      )
    : null;
  let myReview: { rating: number; comment: string | null } | null = null;
  if (reviewTarget && user) {
    myReview = await prisma.review.findUnique({
      where: { listingId_authorId: { listingId: listing.id, authorId: user.id } },
      select: { rating: true, comment: true },
    });
  }

  // Oferta vigente del comprador (no dueño) para el bloque de ofertas del detalle.
  // Expiry perezoso: vencé su PENDING propia si ya pasaron las 48 hs.
  let myOffer: BuyerOffer | null = null;
  if (user && !isOwner) {
    await prisma.offer.updateMany({
      where: {
        listingId: listing.id,
        buyerId: user.id,
        status: "PENDING",
        expiresAt: { lt: new Date() },
      },
      data: { status: "EXPIRED" },
    });
    myOffer = await prisma.offer.findFirst({
      where: { listingId: listing.id, buyerId: user.id, status: { not: "COUNTERED" } },
      orderBy: { createdAt: "desc" },
      select: { id: true, amount: true, status: true, proposedById: true, sellerId: true, buyerId: true },
    });
  }

  // "más de {vendedor}": otras publicaciones ACTIVAS reales del mismo vendedor.
  const masDelVendedor = await prisma.listing.findMany({
    where: { sellerId: listing.sellerId, status: "ACTIVE", id: { not: listing.id } },
    include: { images: { orderBy: { position: "asc" }, take: 1 } },
    orderBy: { createdAt: "desc" },
    take: 4,
  });
  const masItems: ListingCardItem[] = masDelVendedor.map((l) => ({
    id: l.id,
    title: l.title,
    price: Number(l.price),
    image: l.images[0]?.url ?? null,
    city: l.city,
    neighborhood: l.neighborhood,
    condition: l.condition,
  }));

  const firstName = listing.seller.firstName;
  const anioAlta = new Date(listing.seller.createdAt).getFullYear();

  // Estado → sticker del prototipo (mapeo real; PAUSED usa la variante neutra).
  const stickerEstado =
    listing.status === "SOLD" ? (
      <Sticker kind="vendido">vendido</Sticker>
    ) : listing.status === "RESERVED" ? (
      <Sticker kind="reservado">reservada</Sticker>
    ) : listing.status === "PAUSED" ? (
      <Sticker kind="reservado">pausada</Sticker>
    ) : null;

  return (
    <div className="mx-auto max-w-6xl px-4">
      <ViewTracker listingId={listing.id} />

      {/* Miga de pan (datos reales) */}
      <nav className="miga" aria-label="Estás en">
        <ol>
          <li>
            <Link href="/buscar">explorar</Link>
          </li>
          <li>
            <Link href={`/buscar?category=${listing.category.slug}`}>{listing.category.name}</Link>
          </li>
          <li aria-current="page">
            <span className="max-w-[18ch] truncate">{listing.title}</span>
          </li>
        </ol>
      </nav>

      <section className="detalle">
        {/* ── Galería polaroid (lógica intacta en Gallery) ── */}
        <div className="galeria">
          <div className="halftone" aria-hidden="true" />
          <Flor
            tipo="margarita"
            color="tinta"
            rot="16deg"
            style={{ position: "absolute", left: "-5%", bottom: "-3%", zIndex: 0, opacity: 0.6 }}
          />
          <Destello tam="chico" style={{ position: "absolute", right: "-1.2rem", top: "38%", zIndex: 2 }} />
          <div className="relative">
            <CintaWashi
              variante="vichy"
              corta
              rot="5deg"
              style={{ top: "auto", bottom: "-0.7rem", right: "6%", left: "auto", zIndex: 5 }}
            />
            {stickerEstado && (
              <span className="absolute -left-2 top-4 z-[5]">{stickerEstado}</span>
            )}
            <Gallery images={listing.images} title={listing.title} rotulo={`fotos de ${firstName}`} />
          </div>
        </div>

        {/* ── Columna de acciones (misma lógica, piel nueva) ── */}
        <div className="detalle-acciones">
          <p className="antetitulo">{listing.category.name}</p>
          <h1 className="display">{listing.title}</h1>
          <div className="fila-precio">
            <Colgante grande rot="-3deg" className="ml-8">
              {formatPrice(price)}
            </Colgante>
            <span className="etiqueta">publicado {formatRelative(listing.createdAt)}</span>
          </div>
          <div className="chips-datos">
            <span className="inline-flex items-center gap-1.5 rounded-pastilla bg-superficie-2 px-3 py-1.5 font-etiqueta text-xs font-semibold uppercase tracking-[0.06em] text-tinta-2">
              <Tag className="h-3.5 w-3.5" /> {CONDITION_LABELS[listing.condition]}
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-pastilla bg-superficie-2 px-3 py-1.5 font-etiqueta text-xs font-semibold uppercase tracking-[0.06em] text-tinta-2">
              <MapPin className="h-3.5 w-3.5" />
              {listing.neighborhood ? `${listing.neighborhood}, ` : ""}
              {listing.city}
            </span>
          </div>

          {/* Acciones: MISMO árbol de componentes y condiciones que antes */}
          <div className="acciones" id="acciones">
            {isOwner ? (
              <ListingOwnerActions listingId={listing.id} status={listing.status} buyers={buyers} />
            ) : (
              <>
                {listing.status === "ACTIVE" ? (
                  <>
                    <ContactSellerButton listingId={listing.id} sellerId={listing.sellerId} />
                    {user && (!myOffer || myOffer.status !== "PENDING") && (
                      <MakeOfferButton listingId={listing.id} />
                    )}
                  </>
                ) : (
                  <Aviso neutro icon={<Tag className="h-4 w-4" />}>
                    {listing.status === "RESERVED"
                      ? "Esta publicación está reservada."
                      : "Esta publicación no está disponible para contacto."}
                  </Aviso>
                )}
                {myOffer && <BuyerOfferStatus offer={myOffer} />}
                <SaveButton listingId={listing.id} initialFavorited={favorited} />
              </>
            )}
            {/* Calificación tras la venta — para ambas partes, según el rol del target. */}
            {reviewTarget && (
              <ReviewAction
                listingId={listing.id}
                initialReview={myReview}
                ctaLabel={
                  reviewTarget.targetRole === "SELLER"
                    ? "Calificar al vendedor"
                    : "Calificar al comprador"
                }
              />
            )}
          </div>

          {!isOwner && (
            <Aviso icon={<Lock className="h-4 w-4" />}>
              Encontrate en lugares públicos y pagá cuando tengas el producto en la mano.
            </Aviso>
          )}

          {/* Estadísticas (PRO+) */}
          {stats && (
            <div className="card mt-4 p-4">
              <p className="etiqueta mb-3">estadísticas · pro+</p>
              <div className="grid grid-cols-3 gap-2 text-center">
                <div>
                  <Eye className="mx-auto h-5 w-5 text-tinta-3" />
                  <p className="mt-1 font-etiqueta text-lg font-bold">{stats.views}</p>
                  <p className="text-xs text-tinta-2">Visitas</p>
                </div>
                <div>
                  <Heart className="mx-auto h-5 w-5 text-tinta-3" />
                  <p className="mt-1 font-etiqueta text-lg font-bold">{stats.favs}</p>
                  <p className="text-xs text-tinta-2">Guardados</p>
                </div>
                <div>
                  <MessageCircle className="mx-auto h-5 w-5 text-tinta-3" />
                  <p className="mt-1 font-etiqueta text-lg font-bold">{stats.contacts}</p>
                  <p className="text-xs text-tinta-2">Contactos</p>
                </div>
              </div>
            </div>
          )}
          {isOwner && sellerPlan !== "PRO_PLUS" && (
            <Link
              href="/suscripcion"
              className="mt-4 flex items-center justify-center gap-2 rounded-m border border-linea bg-superficie p-3 text-sm font-medium text-tinta transition hover:border-tinta"
            >
              <Crown className="h-4 w-4 text-tinta-2" /> Ver estadísticas de esta publicación con PRO+
            </Link>
          )}

          {/* Vendedor real: estampilla con el avatar de la app (con su fallback) */}
          <aside className="vendedora card p-5" aria-label="Quién vende">
            <div className="vendedora-cabecera">
              <Estampilla rot="-2deg">
                <Avatar
                  firstName={listing.seller.firstName}
                  lastName={listing.seller.lastName}
                  src={listing.seller.avatarUrl}
                  size={56}
                />
              </Estampilla>
              <div className="min-w-0">
                <p className="vendedora-nombre">
                  {listing.seller.firstName} {listing.seller.lastName}
                </p>
                <p className="vendedora-meta">
                  {listing.seller.city} · en trato desde {anioAlta}
                </p>
              </div>
            </div>
            <div className="vendedora-chips">
              <VerificationBadge status={listing.seller.verification} />
              {sellerPlan && <ProBadge plan={sellerPlan} />}
              {sellerReviewCount > 0 && (
                <span className="inline-flex items-center gap-1 rounded-pastilla bg-superficie-2 px-2.5 py-1 font-etiqueta text-[0.6875rem] font-semibold uppercase tracking-[0.06em] text-tinta-2">
                  <Stars value={Math.round(sellerAvg)} size={11} /> {sellerAvg.toFixed(1)} ·{" "}
                  {sellerReviewCount} {sellerReviewCount === 1 ? "reseña" : "reseñas"}
                </span>
              )}
              {sellerSoldCount > 0 && (
                <span className="rounded-pastilla bg-superficie-2 px-2.5 py-1 font-etiqueta text-[0.6875rem] font-semibold uppercase tracking-[0.06em] text-tinta-2">
                  {sellerSoldCount} {sellerSoldCount === 1 ? "venta" : "ventas"}
                </span>
              )}
            </div>
            <div className="vendedora-pie">
              <TrustMeta createdAt={listing.seller.createdAt} salesCount={sellerSoldCount} />
              <Link href={`/usuarios/${listing.seller.id}`} className="ver-todo">
                ver perfil →
              </Link>
            </div>
          </aside>
        </div>
      </section>

      {/* ── Descripción + ficha técnica (datos reales) ── */}
      <section className="detalle-cuerpo">
        <div className="descripcion">
          <p className="antetitulo">lo cuenta {firstName}</p>
          <h2 className="titulo">descripción</h2>
          {/* Contactos ocultos (links, teléfonos, @usuarios) — el trato queda en la app */}
          <p className="whitespace-pre-line text-sm leading-relaxed">
            {hideContactInfo(listing.description)}
          </p>
        </div>
        <div className="ficha">
          <p className="antetitulo">datos duros</p>
          <h2 className="titulo">ficha técnica</h2>
          <table>
            <tbody>
              <tr>
                <th scope="row">categoría</th>
                <td>{listing.category.name}</td>
              </tr>
              <tr>
                <th scope="row">estado</th>
                <td>{CONDITION_LABELS[listing.condition]}</td>
              </tr>
              <tr>
                <th scope="row">zona</th>
                <td>
                  {listing.neighborhood ? `${listing.neighborhood}, ` : ""}
                  {listing.city}, {listing.province}
                </td>
              </tr>
              <tr>
                <th scope="row">publicado</th>
                <td>{formatRelative(listing.createdAt)}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      {/* Ubicación aproximada (feature real: se mantiene con piel nueva) */}
      <div className="card mt-10 p-6">
        <p className="antetitulo">zona aproximada</p>
        <h2 className="titulo mb-4 mt-2">ubicación</h2>
        <LocationMap
          lat={mapLat}
          lng={mapLng}
          label={`${listing.neighborhood ? listing.neighborhood + ", " : ""}${listing.city}`}
        />
        <p className="mt-2 text-xs text-tinta-2">
          Por seguridad, solo mostramos la zona aproximada, nunca la dirección exacta.
        </p>
      </div>

      {/* Más publicaciones reales del vendedor */}
      {masItems.length > 0 && (
        <section className="pb-6 pt-10">
          <div className="cabecera-seccion">
            <div>
              <p className="antetitulo">del mismo vendedor</p>
              <h2 className="titulo mt-1.5">más de {firstName}</h2>
            </div>
            <Link href={`/usuarios/${listing.seller.id}`} className="ver-todo">
              ver perfil →
            </Link>
          </div>
          <div className="grilla-productos grid grid-cols-2 gap-4 sm:grid-cols-4">
            {masItems.map((item) => (
              <ListingCard key={item.id} item={item} />
            ))}
          </div>
        </section>
      )}

      {!isOwner && (
        <div className="my-8 text-center">
          <ReportButton listingId={listing.id} />
        </div>
      )}

      {/* Barra de compra mobile: solo navegación (ancla a las acciones reales) */}
      {!isOwner && listing.status === "ACTIVE" && (
        <div className="barra-compra">
          <div>
            <span className="font-etiqueta text-lg font-bold">{formatPrice(price)}</span>
            <span className="etiqueta block">{CONDITION_LABELS[listing.condition]}</span>
          </div>
          <a
            href="#acciones"
            className="rounded-pastilla bg-verde px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-verde-profundo active:scale-[0.97]"
          >
            Contactar
          </a>
        </div>
      )}
    </div>
  );
}
