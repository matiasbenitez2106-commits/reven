import { notFound } from "next/navigation";
import { Package, Star } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { Avatar } from "@/components/ui/Avatar";
import { Stars } from "@/components/ui/Stars";
import { Sticker } from "@/components/ui/Sticker";
import { VerificationBadge } from "@/components/VerificationBadge";
import { ListingCard } from "@/components/listings/ListingCard";
import { CintaWashi, Chinche, ClipPapel, Destello, Estampilla, Flor } from "@/components/scrapbook";
import { SelloGoma, Matasellos } from "@/components/scrapbook/sellos";
import { activePlan } from "@/lib/subscriptions";
import { formatRelative } from "@/lib/utils";

export async function generateMetadata({ params }: { params: { id: string } }) {
  const u = await prisma.user.findUnique({
    where: { id: params.id },
    select: { firstName: true, lastName: true },
  });
  return { title: u ? `${u.firstName} ${u.lastName}` : "Usuario" };
}

// Hitos de ventas para el sello "próximo" del pasaporte.
const HITOS_VENTAS = [5, 10, 25, 50, 100, 250, 500];

export default async function PublicProfilePage({ params }: { params: { id: string } }) {
  const u = await prisma.user.findUnique({
    where: { id: params.id },
    select: {
      id: true,
      firstName: true,
      lastName: true,
      avatarUrl: true,
      verification: true,
      city: true,
      province: true,
      createdAt: true,
      proPlan: true,
      proUntil: true,
    },
  });
  if (!u) notFound();

  const plan = activePlan(u.proPlan, u.proUntil);

  // Reputación recibida, SEPARADA por rol: como vendedor (lo principal del perfil
  // y lo que alimenta el feed) y como comprador. No se mezclan.
  const [reviewStats, buyerStats, reviews, salesCount, activeCount] = await Promise.all([
    prisma.review.aggregate({
      where: { targetId: u.id, targetRole: "SELLER" },
      _avg: { rating: true },
      _count: true,
    }),
    prisma.review.aggregate({
      where: { targetId: u.id, targetRole: "BUYER" },
      _avg: { rating: true },
      _count: true,
    }),
    prisma.review.findMany({
      where: { targetId: u.id, targetRole: "SELLER" },
      orderBy: { createdAt: "desc" },
      take: 50,
      select: {
        id: true,
        rating: true,
        comment: true,
        createdAt: true,
        author: { select: { firstName: true, lastName: true, avatarUrl: true } },
      },
    }),
    // Ventas concretadas (señal de confianza): publicaciones del usuario en SOLD.
    prisma.listing.count({ where: { sellerId: u.id, status: "SOLD" } }),
    prisma.listing.count({ where: { sellerId: u.id, status: "ACTIVE" } }),
  ]);
  const reviewCount = reviewStats._count;
  const avg = reviewStats._avg.rating ?? 0;
  const buyerCount = buyerStats._count;
  const buyerAvg = buyerStats._avg.rating ?? 0;

  const now = new Date();
  const listings = await prisma.listing.findMany({
    where: { sellerId: u.id, status: "ACTIVE" },
    include: {
      images: { orderBy: { position: "asc" }, take: 1 },
    },
    orderBy: { createdAt: "desc" },
    take: 24,
  });

  // "Tu álbum": estado real del corazón para quien mira el perfil (si está logueado).
  const viewer = await getCurrentUser();
  const favIds = viewer
    ? new Set(
        (
          await prisma.favorite.findMany({
            where: { userId: viewer.id },
            select: { listingId: true },
          })
        ).map((f) => f.listingId)
      )
    : new Set<string>();

  const items = listings.map((l) => ({
    id: l.id,
    title: l.title,
    price: Number(l.price),
    image: l.images[0]?.url ?? null,
    city: l.city,
    neighborhood: l.neighborhood,
    condition: l.condition,
    sellerVerified: u.verification === "VERIFIED",
    distanceKm: null,
    featured: l.featuredUntil ? new Date(l.featuredUntil) > now : false,
    favorited: favIds.has(l.id),
  }));

  // ── Pasaporte: TODO derivado de datos reales ──
  const verificado = u.verification === "VERIFIED";
  const anioAlta = new Date(u.createdAt).getFullYear();
  const unAnioEnTrato = now.getTime() - new Date(u.createdAt).getTime() >= 365 * 24 * 60 * 60 * 1000;
  const proximoHito = HITOS_VENTAS.find((h) => h > salesCount) ?? HITOS_VENTAS[HITOS_VENTAS.length - 1];
  const nombre = `${u.firstName} ${u.lastName}`;

  return (
    <div>
      {/* ===== cabecera de perfil ===== */}
      <section className="perfil-cabecera">
        <div className="halftone" aria-hidden="true" />
        <div className="mx-auto max-w-6xl px-4">
          <div className="perfil-hero">
            <span className="relative mt-2 inline-block shrink-0 self-start">
              <Estampilla rot="-2deg">
                {/* Avatar real de la app: foto, o su fallback de iniciales dentro del marco */}
                <Avatar firstName={u.firstName} lastName={u.lastName} src={u.avatarUrl} size={100} />
              </Estampilla>
              <Matasellos
                arco={`TRATO · ${u.city.toUpperCase()} · ${u.province.toUpperCase()}`}
                fecha="DESDE"
                anio={String(anioAlta)}
                className="absolute"
                style={{ left: "3.4rem", bottom: "-1.4rem", width: "5.8rem" }}
              />
            </span>
            <div className="min-w-0">
              <p className="antetitulo">
                {verificado ? "identidad verificada" : "perfil"} — {u.city}, {u.province}
              </p>
              <div className="perfil-nombre">
                <h1 className="display-xl">{u.firstName}</h1>
                {plan && (
                  <Sticker kind={plan === "PRO_PLUS" ? "pro-plus" : "pro"} className="mt-[0.6em]">
                    {plan === "PRO_PLUS" ? "pro+" : "pro"}
                  </Sticker>
                )}
              </div>
              <p className="mt-1 text-sm text-tinta-2">{nombre}</p>
              <div className="perfil-chips">
                <VerificationBadge status={u.verification} />
                {reviewCount > 0 && (
                  <span className="inline-flex items-center gap-1 rounded-pastilla bg-superficie-2 px-2.5 py-1 font-etiqueta text-[0.6875rem] font-semibold uppercase tracking-[0.06em] text-tinta-2">
                    <Stars value={Math.round(avg)} size={11} /> {avg.toFixed(1)} · {reviewCount} como
                    vendedor
                  </span>
                )}
                {buyerCount > 0 && (
                  <span className="rounded-pastilla bg-superficie-2 px-2.5 py-1 font-etiqueta text-[0.6875rem] font-semibold uppercase tracking-[0.06em] text-tinta-2">
                    ★ {buyerAvg.toFixed(1)} como comprador
                  </span>
                )}
                {salesCount > 0 && (
                  <span className="rounded-pastilla bg-superficie-2 px-2.5 py-1 font-etiqueta text-[0.6875rem] font-semibold uppercase tracking-[0.06em] text-tinta-2">
                    {salesCount} {salesCount === 1 ? "venta" : "ventas"}
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Ficha de datos duros (todos reales) */}
          <dl className="perfil-ficha">
            <div>
              <dt>publicaciones activas</dt>
              <dd>{activeCount}</dd>
            </div>
            <div>
              <dt>ventas cerradas</dt>
              <dd>{salesCount}</dd>
            </div>
            <div>
              <dt>en trato desde</dt>
              <dd>{anioAlta}</dd>
            </div>
          </dl>
        </div>
      </section>

      {/* ===== pasaporte de sellos (hitos REALES; lo pendiente va punteado) ===== */}
      <section className="pasaporte mx-auto max-w-6xl px-4" aria-label={`El pasaporte de ${u.firstName}`}>
        <p className="antetitulo">el pasaporte de {u.firstName.toLowerCase()}</p>
        <div className="pasaporte-fila">
          <SelloGoma
            texto={verificado ? "IDENTIDAD VERIFICADA · TRATO ·" : "VERIFICÁ TU IDENTIDAD ·"}
            pendiente={!verificado}
            etiqueta={verificado ? "Sello: identidad verificada con DNI" : "Sello pendiente: verificá tu identidad"}
          />
          <SelloGoma
            texto={salesCount > 0 ? "VENTAS CERRADAS · TRATO ·" : "PRIMERA VENTA · EN CAMINO ·"}
            centro={salesCount > 0 ? String(salesCount) : "01"}
            variante="tinta"
            pendiente={salesCount === 0}
            etiqueta={
              salesCount > 0
                ? `Sello: ${salesCount} ${salesCount === 1 ? "venta cerrada" : "ventas cerradas"}`
                : "Sello pendiente: primera venta en camino"
            }
          />
          <SelloGoma
            texto={unAnioEnTrato ? "MIEMBRO DESDE · TRATO ·" : "PRIMER AÑO EN TRATO ·"}
            centro={String(anioAlta)}
            variante="oxido"
            pendiente={!unAnioEnTrato}
            etiqueta={
              unAnioEnTrato
                ? `Sello: miembro desde ${anioAlta}`
                : `Sello pendiente: primer año en trato (desde ${anioAlta})`
            }
          />
          <SelloGoma
            texto={`PRÓXIMO SELLO · ${proximoHito} VENTAS ·`}
            centro={String(proximoHito)}
            variante="tinta"
            pendiente
            etiqueta={`Próximo sello: ${proximoHito} ventas`}
          />
          <span className="inline-flex items-center gap-2" aria-hidden="true">
            <Flor tipo="hojita" rot="14deg" />
            <Destello tam="chico" color="verde" />
          </span>
        </div>
        <p className="pasaporte-ayuda text-sm text-tinta-2">
          cada logro en trato se estampa en el pasaporte: verificación, ventas, antigüedad. lo
          punteado es lo que viene.
        </p>
      </section>

      {/* ===== publicaciones activas (reales) ===== */}
      <section className="mx-auto max-w-6xl px-4 pb-10 pt-8">
        <div className="cabecera-seccion">
          <div>
            <p className="antetitulo">en venta ahora</p>
            <h2 className="titulo mt-1.5">
              publicaciones <em className="acento acento--verde">activas</em> · {items.length}
            </h2>
          </div>
        </div>

        {items.length === 0 ? (
          <div className="card flex flex-col items-center gap-2 p-12 text-center text-tinta-2">
            <Package className="h-10 w-10 text-tinta-3" />
            <p>No tiene publicaciones activas en este momento.</p>
          </div>
        ) : (
          <div className="grilla-productos grid grid-cols-2 gap-4 sm:grid-cols-3">
            {items.map((item, i) => (
              <div key={item.id} className="relative">
                {i === 1 && <CintaWashi corta style={{ top: "-0.6rem", left: "28%" }} rot="-4deg" />}
                <ListingCard item={item} />
              </div>
            ))}
          </div>
        )}
      </section>

      {/* ===== reseñas (reales; cada una sujeta con una pieza distinta) ===== */}
      <section className="mx-auto max-w-6xl px-4 pb-14" id="resenas">
        <div className="cabecera-seccion">
          <div>
            <p className="antetitulo">lo que dicen</p>
            <h2 className="titulo mt-1.5">reseñas · {reviewCount}</h2>
          </div>
        </div>
        {reviewCount === 0 ? (
          <div className="card flex flex-col items-center gap-2 p-12 text-center text-tinta-2">
            <Star className="h-10 w-10 text-tinta-3" />
            <p>Todavía no tiene reseñas. La primera se estampa acá.</p>
          </div>
        ) : (
          <div className="grilla-resenas pt-4">
            {reviews.map((r, i) => (
              <article key={r.id} className="card resena p-5">
                {i % 3 === 0 && <CintaWashi corta />}
                {i % 3 === 1 && <Chinche color="verde" style={{ top: "-0.5rem", left: "14%" }} />}
                {i % 3 === 2 && <ClipPapel style={{ left: "1rem" }} />}
                <div className="resena-cabeza">
                  <Avatar
                    firstName={r.author.firstName}
                    lastName={r.author.lastName}
                    src={r.author.avatarUrl}
                    size={32}
                  />
                  <span className="resena-nombre">
                    {r.author.firstName} {r.author.lastName}
                  </span>
                  <span className="ml-auto">
                    <Stars value={r.rating} size={13} />
                  </span>
                </div>
                {r.comment && <p className="resena-texto">{r.comment}</p>}
                <p className="resena-pie etiqueta">{formatRelative(r.createdAt)}</p>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
