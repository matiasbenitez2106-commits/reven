import Link from "next/link";
import Image from "next/image";
import { redirect } from "next/navigation";
import { ShieldCheck, Tag, Lock, Plus } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { searchListings } from "@/lib/listings";
import { searchSchema } from "@/lib/validations";
import { ListingCard } from "@/components/listings/ListingCard";
import { HomeSearch } from "@/components/search/HomeSearch";
import {
  CintaWashi,
  CintaEsquina,
  Broche,
  Chinche,
  Colgante,
  Destello,
  Estrella,
  Estampilla,
  Flor,
  FrasePegada,
  Garabato,
  Nota,
  RecortePalabra,
} from "@/components/scrapbook";
import { Matasellos } from "@/components/scrapbook/sellos";

// Contenido dependiente de la DB: render por request (listings siempre frescos)
export const dynamic = "force-dynamic";

export default async function Home() {
  // El admin es un usuario especial: va directo a su panel, no a la home de usuario.
  const current = await getCurrentUser();
  if (current?.role === "ADMIN") redirect("/admin");

  const [user, result, categories] = await Promise.all([
    Promise.resolve(current),
    searchListings(searchSchema.parse({})),
    prisma.category.findMany({ orderBy: { order: "asc" }, select: { slug: true, name: true } }),
  ]);

  // "Tu álbum": estado real del corazón por tarjeta (una query, solo logueado).
  const favIds = user
    ? new Set(
        (
          await prisma.favorite.findMany({
            where: { userId: user.id },
            select: { listingId: true },
          })
        ).map((f) => f.listingId)
      )
    : new Set<string>();
  const conAlbum = result.items.map((i) => ({ ...i, favorited: favIds.has(i.id) }));

  // Destacados REALES (featuredUntil vigente). La sección solo existe si hay.
  const destacados = conAlbum.filter((i) => i.featured).slice(0, 4);
  const recientes = conAlbum.filter((i) => !destacados.some((d) => d.id === i.id)).slice(0, 8);
  const firstName = user?.name?.split(" ")[0];
  const anio = new Date().getFullYear();

  return (
    <div>
      {/* ===== hero editorial ===== */}
      <section className="hero">
        <div className="hero-grilla mx-auto max-w-6xl px-4">
          <div className="hero-texto">
            {user ? (
              <>
                <span className="etiqueta etiqueta-rotulo">tu feria de todos los días</span>
                <h1 className="display-xl mt-4">
                  hola, <em className="acento acento--verde">{firstName ?? "hola"}</em>. ¿qué
                  buscás hoy?
                </h1>
                <HomeSearch />
                <div className="mt-6 flex flex-wrap items-center gap-3">
                  <Link
                    href="/publicar"
                    className="inline-flex items-center gap-1.5 rounded-pastilla bg-verde px-6 py-3 text-sm font-semibold text-white transition hover:bg-verde-profundo active:scale-[0.97]"
                  >
                    <Plus className="h-4 w-4" /> Publicar
                  </Link>
                  <Link
                    href="/buscar"
                    className="rounded-pastilla border-[1.5px] border-tinta px-6 py-3 text-sm font-semibold text-tinta transition hover:bg-tinta hover:text-papel active:scale-[0.97]"
                  >
                    Explorar
                  </Link>
                </div>
              </>
            ) : (
              <>
                <span className="etiqueta etiqueta-rotulo">
                  marketplace verificado — hecho en argentina
                </span>
                <h1 className="display-xl">
                  comprá y vendé lo que quieras, entre personas{" "}
                  <em className="acento acento--verde rodeado">
                    reales
                    <svg
                      className="garabato-ovalo"
                      viewBox="0 0 120 52"
                      preserveAspectRatio="none"
                      aria-hidden="true"
                    >
                      <path
                        d="M10 28 C14 10 66 4 94 11 C114 17 112 36 86 42 C56 48 14 45 9 31 C6 22 22 13 46 9"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.6"
                        strokeLinecap="round"
                      />
                    </svg>
                  </em>
                  .
                </h1>
                <p className="hero-sub">
                  Encontrá de todo cerca tuyo: gente verificada, precios justos y cero vueltas.
                  Publicá y vendé gratis, sin comisiones.
                </p>
                <HomeSearch />
                <div className="mt-6 flex flex-wrap items-center gap-3">
                  <Link
                    href="/registrarse"
                    className="rounded-pastilla bg-verde px-6 py-3 text-sm font-semibold text-white transition hover:bg-verde-profundo active:scale-[0.97]"
                  >
                    Crear cuenta gratis
                  </Link>
                  <Link
                    href="/buscar"
                    className="rounded-pastilla border-[1.5px] border-tinta px-6 py-3 text-sm font-semibold text-tinta transition hover:bg-tinta hover:text-papel active:scale-[0.97]"
                  >
                    Explorar publicaciones
                  </Link>
                </div>
                {/* Claims REALES (sin números inventados) */}
                <div className="hero-chips">
                  <span className="inline-flex items-center gap-1.5 rounded-pastilla bg-verde-tinte px-3 py-1.5 font-etiqueta text-xs font-semibold uppercase tracking-[0.06em] text-verde-texto">
                    <ShieldCheck className="h-3.5 w-3.5" /> vendedores con dni
                  </span>
                  <span className="inline-flex items-center gap-1.5 rounded-pastilla bg-superficie-2 px-3 py-1.5 font-etiqueta text-xs font-semibold uppercase tracking-[0.06em] text-tinta-2">
                    <Tag className="h-3.5 w-3.5" /> 0% comisión
                  </span>
                  <span className="inline-flex items-center gap-1.5 rounded-pastilla bg-superficie-2 px-3 py-1.5 font-etiqueta text-xs font-semibold uppercase tracking-[0.06em] text-tinta-2">
                    <Lock className="h-3.5 w-3.5" /> datos encriptados
                  </span>
                </div>
                <Garabato tipo="flecha" className="hero-flecha" />
                <Destello className="hero-flecha" style={{ transform: "none", marginLeft: "0.6rem" }} />
                <Destello tam="chico" color="verde" className="hero-flecha" style={{ transform: "none" }} />
                {/* Foto editorial mobile (decoración curada, no una publicación) */}
                <div className="hero-foto-mobile" aria-hidden="true">
                  <div className="polaroid pila" style={{ ["--rot" as string]: "-2deg" }}>
                    <Broche color="verde" />
                    <Image
                      src="/recortes/planta.png"
                      alt=""
                      width={440}
                      height={550}
                      priority
                      sizes="(max-width: 899px) 70vw, 1px"
                      style={{ aspectRatio: "4/5", objectFit: "contain", background: "var(--superficie-2)" }}
                    />
                    <span className="polaroid-pie">lo que no usás, acá</span>
                  </div>
                </div>
              </>
            )}
          </div>

          {/* Collage editorial CURADO: decoración estática, no publicaciones vivas */}
          <div className="hero-collage" aria-hidden="true">
            <div className="halftone" />
            <Flor tipo="ramita" style={{ position: "absolute", left: "1%", bottom: "24%", zIndex: 0 }} rot="-18deg" />
            <Destello tam="chico" style={{ position: "absolute", left: "8%", bottom: "20%", zIndex: 0 }} />
            <div className="pieza pieza-c">
              <Chinche style={{ top: "-0.4rem", left: "44%" }} />
              <Image
                src="/recortes/mochila.png"
                alt=""
                width={340}
                height={453}
                className="foto-recorte"
                sizes="(min-width: 900px) 8.5rem, 1px"
                style={{ aspectRatio: "3/4", objectFit: "contain", background: "var(--superficie-2)" }}
              />
            </div>
            <div className="pieza pieza-a">
              <div className="polaroid pila" style={{ ["--rot" as string]: "-2.5deg" }}>
                <Broche color="oxido" rot="3deg" />
                <Image
                  src="/recortes/silla.png"
                  alt=""
                  width={608}
                  height={760}
                  priority
                  sizes="(min-width: 900px) 19rem, 1px"
                  style={{ aspectRatio: "4/5", objectFit: "contain", background: "var(--superficie-2)" }}
                />
                <span className="polaroid-pie">lo que no usás, acá</span>
              </div>
              <Image src="/brand/o-check-sticker.png" alt="" width={109} height={109} className="sticker-o" />
            </div>
            <div className="pieza pieza-b">
              <CintaWashi variante="vichy-verde" corta style={{ top: "-0.7rem", right: "10%", left: "auto" }} rot="7deg" />
              <Image
                src="/recortes/lampara.png"
                alt=""
                width={400}
                height={400}
                className="foto-recorte"
                sizes="(min-width: 900px) 12.5rem, 1px"
                style={{ aspectRatio: "1/1", objectFit: "contain", background: "var(--superficie-2)" }}
              />
            </div>
            <div className="pieza pieza-d">
              <Image
                src="/recortes/zapas-jordan.png"
                alt=""
                width={352}
                height={352}
                className="recorte-producto"
                sizes="(min-width: 900px) 11rem, 1px"
                style={{ width: "100%", height: "auto" }}
              />
              <Colgante>
                <span className="font-etiqueta text-sm font-bold">0% comisión</span>
              </Colgante>
            </div>
          </div>
        </div>
      </section>

      {/* ===== categorías (reales, numeradas) ===== */}
      <section className="mx-auto max-w-6xl px-4" aria-label="Categorías">
        <div className="fila-categorias">
          <Link
            href="/buscar"
            className="inline-flex shrink-0 items-center gap-2 rounded-pastilla bg-tinta px-4 py-2 font-etiqueta text-xs font-semibold uppercase tracking-[0.06em] text-papel"
          >
            <b className="font-normal opacity-75">00</b>todo
          </Link>
          {categories.map((c, i) => (
            <Link
              key={c.slug}
              href={`/buscar?category=${c.slug}`}
              className="inline-flex shrink-0 items-center gap-2 rounded-pastilla bg-superficie-2 px-4 py-2 font-etiqueta text-xs font-semibold uppercase tracking-[0.06em] text-tinta-2 transition hover:text-tinta"
            >
              {/* En oscuro el número sube a tinta-2: tinta-3 a 12px no llega a AA
                  (el token es "nunca texto chico"); en claro sí pasa, queda tenue. */}
              <b className="font-normal text-tinta-3 dark:text-tinta-2">{String(i + 1).padStart(2, "0")}</b>
              {c.name}
            </Link>
          ))}
        </div>
      </section>

      {/* ===== recién publicado (datos REALES) ===== */}
      <section className="mx-auto max-w-6xl px-4 pb-12 pt-8">
        <div className="cabecera-seccion">
          <div>
            <p className="antetitulo">recién publicado</p>
            <h2 className="titulo mt-1.5">lo nuevo en trato</h2>
          </div>
          <Link href="/buscar" className="ver-todo">
            ver todo →
          </Link>
        </div>

        {recientes.length === 0 ? (
          <div className="flex flex-col items-start gap-5 sm:flex-row sm:items-center">
            <Nota className="max-w-[16rem]" rot="-1.5deg">
              <p className="etiqueta mb-1" style={{ color: "var(--tinta-nota)" }}>
                página en blanco
              </p>
              <p className="font-semibold leading-snug">
                el álbum recién empieza: lo primero que se publique va a aparecer acá.
              </p>
            </Nota>
            <Link
              href="/publicar"
              className="rounded-pastilla bg-verde px-6 py-3 text-sm font-semibold text-white transition hover:bg-verde-profundo active:scale-[0.97]"
            >
              Publicá lo primero
            </Link>
          </div>
        ) : (
          <div className="grilla-productos grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {recientes.map((item, i) => (
              <div key={item.id} className="relative">
                {/* Dosis scrapbook: 2-3 toques repartidos en la grilla */}
                {i === 1 && <CintaEsquina der />}
                {i === 4 && <Chinche style={{ top: "-0.45rem", left: "46%" }} />}
                {i === 6 && <CintaEsquina />}
                <ListingCard item={item} />
              </div>
            ))}
            {/* Pre-lanzamiento: con pocas publicaciones la grilla invita, no queda rala */}
            {recientes.length < 4 && (
              // Sin aria-label: el nombre accesible sale del texto visible
              // ("tu lugar en el álbum…") → sin mismatch label-in-name.
              <Link href="/publicar" className="group relative block">
                <div className="grid aspect-[4/5] w-full place-items-center rounded-s border-[1.5px] border-dashed border-tinta-3 bg-superficie p-4 text-center transition group-hover:border-verde">
                  <div>
                    <span className="mx-auto grid h-11 w-11 place-items-center rounded-full bg-verde-tinte text-verde-texto transition group-hover:bg-verde group-hover:text-white">
                      <Plus className="h-5 w-5" />
                    </span>
                    <p className="mt-3 font-semibold text-tinta">tu lugar en el álbum</p>
                    <p className="mt-1 text-sm text-tinta-2">publicá gratis, sin comisiones</p>
                  </div>
                </div>
                <p className="px-0.5 pt-3 font-etiqueta text-[11px] uppercase tracking-[0.06em] text-tinta-3">
                  se está armando la feria
                </p>
              </Link>
            )}
          </div>
        )}
      </section>

      {/* ===== banda de confianza (claims verdaderos + mensaje de marca) ===== */}
      <BandaConfianza anio={anio} />

      {/* ===== destacados: SOLO si hay destacados reales vigentes ===== */}
      {destacados.length > 0 && (
        <section className="seccion-destacados mx-auto max-w-6xl px-4 pb-12 pt-4">
          <div className="cabecera-seccion">
            <div>
              <p className="antetitulo">selección destacada</p>
              <h2 className="titulo mt-1.5">
                destacados de la <em className="acento acento--oxido">semana</em>
              </h2>
            </div>
            <Link href="/buscar" className="ver-todo">
              ver todo →
            </Link>
          </div>
          <div className="grilla-productos grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {destacados.map((item, i) => (
              <div key={item.id} className="relative">
                {i === 0 && <CintaWashi corta style={{ top: "-0.55rem", left: "30%" }} rot="-4deg" />}
                {i === 2 && (
                  <CintaWashi variante="verde" corta style={{ top: "-0.55rem", right: "26%", left: "auto" }} rot="5deg" />
                )}
                <ListingCard item={item} />
              </div>
            ))}
          </div>
        </section>
      )}

      {/* ===== cta final ===== */}
      <section className="cta-final">
        <div className="cta-grilla mx-auto max-w-6xl px-4">
          <div className="cta-caja">
            <p className="etiqueta">gratis, siempre</p>
            <h2 className="display mt-3 flex flex-wrap items-baseline gap-[0.32em]">
              ¿tenés algo dando vueltas? <RecortePalabra palabra="vendelo" />
            </h2>
            <Link
              href="/publicar"
              className="inline-block rounded-pastilla bg-verde px-8 py-3.5 text-base font-semibold text-white transition hover:bg-verde-profundo active:scale-[0.97]"
            >
              Publicá gratis
            </Link>
            <p className="etiqueta cta-nota">sin comisiones · publicás en minutos</p>
          </div>
          <aside className="cta-composicion" aria-hidden="true">
            <Image
              src="/recortes/planta.png"
              alt=""
              width={160}
              height={200}
              className="recorte-producto recorte-planta"
              sizes="5rem"
              style={{ height: "auto" }}
            />
            <Nota className="cta-nota-papel" style={{ display: "block" }}>
              <p className="etiqueta mb-1" style={{ color: "var(--tinta-nota)" }}>
                regla de la casa
              </p>
              <p className="font-semibold leading-snug">lo que no usaste en un año, va a trato.</p>
            </Nota>
          </aside>
        </div>
      </section>
    </div>
  );
}

function BandaConfianza({ anio }: { anio: number }) {
  return (
    <section className="banda-papel banda-confianza">
      <div className="banda-confianza-grilla mx-auto max-w-6xl px-4">
        <div className="confianza-item">
          <p className="antetitulo">01</p>
          <h3>gente verificada con dni</h3>
          <p>cada persona que vende validó su identidad con documento y selfie. sabés quién está del otro lado.</p>
        </div>
        <div className="confianza-item">
          <p className="antetitulo">02</p>
          <h3>ofertá en el chat</h3>
          <p>negociá el precio directo con la otra persona: ofertá, contraofertá y cerrá el trato.</p>
        </div>
        <div className="confianza-item">
          <p className="antetitulo">03</p>
          <h3>sin comisiones</h3>
          <p>publicá y vendé gratis. lo que pactás es lo que recibís, siempre.</p>
        </div>
        <div className="banda-extra" style={{ gridColumn: "1 / -1" }}>
          {/* Mensaje de MARCA (no hay testimonios reales todavía — nada trucho) */}
          <FrasePegada firma="— la regla de la casa">
            acá no hay perfiles truchos: <b>todas las personas están verificadas con su dni</b>. de
            trato a trato.
          </FrasePegada>
          <span className="relative inline-block" aria-hidden="true">
            <Estampilla avatar rot="3deg">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/brand/o-check-sticker.png" alt="" style={{ background: "var(--superficie-2)", padding: "0.5rem" }} />
            </Estampilla>
            <Matasellos
              arco="TRATO · HECHO EN ARGENTINA · CORREO DEL ÁLBUM"
              fecha={`EST. ${anio}`}
              oxido
              className="absolute"
              style={{ left: "1.9rem", top: "-0.5rem" }}
            />
          </span>
          <Estrella variante="cosida" style={{ marginLeft: "0.5rem" }} />
        </div>
      </div>
    </section>
  );
}
