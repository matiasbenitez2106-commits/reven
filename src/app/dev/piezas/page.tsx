import { notFound } from "next/navigation";
import {
  CintaWashi,
  CintaEsquina,
  Polaroid,
  FotoRecorte,
  PapelCuadriculado,
  BandaPapel,
  Nota,
  Pila,
  TrozoPapel,
  HojaCuaderno,
  PapelFibras,
  Broche,
  Chinche,
  ClipPapel,
  Esquinero,
  BotonCostura,
  SelloLacre,
  Flor,
  Destello,
  Estrella,
  RecortePalabra,
  Garabato,
  TachadoGarabato,
  Estampilla,
  FrasePegada,
  Sobre,
  TiraPelicula,
  Colgante,
  Ticket,
  RecorteProducto,
  SelloGoma,
  Matasellos,
  MonoVichy,
} from "@/components/scrapbook";

export const metadata = { title: "Kit scrapbook (dev)", robots: { index: false, follow: false } };

// Muestrario interno del kit scrapbook (equivale a la sección 10 del
// design-system del prototipo). SOLO desarrollo: en producción devuelve 404.
export default function PiezasPage() {
  if (process.env.NODE_ENV === "production") notFound();

  return (
    <div className="mx-auto max-w-5xl space-y-14 px-4 py-10">
      <header>
        <p className="font-etiqueta text-xs uppercase tracking-etiqueta text-tinta-2">
          dev — kit scrapbook v3
        </p>
        <h1 className="mt-1 text-3xl font-black tracking-display">
          las piezas, <em className="font-serif italic font-normal text-verde-texto">todas</em>
        </h1>
        <p className="mt-2 max-w-[60ch] text-sm text-tinta-2">
          Muestrario de los ~30 motivos (secciones 15, 15b, 15c y 15d del prototipo). Esta página
          no existe en producción.
        </p>
      </header>

      {/* ── Cintas ── */}
      <Seccion titulo="cintas washi (crema / verde / óxido / vichy / vichy verde / negra / esquina)">
        <div className="flex flex-wrap items-start gap-10 pt-8">
          {(["crema", "verde", "oxido", "vichy", "vichy-verde", "negra"] as const).map((v) => (
            <Especimen key={v} nombre={`cinta ${v}`}>
              <span className="relative block h-24 w-36 rounded-s bg-superficie-2">
                <CintaWashi variante={v} style={{ top: "-0.8rem", left: "3rem" }} />
              </span>
            </Especimen>
          ))}
          <Especimen nombre="cinta esquina">
            <span className="relative block h-24 w-36 overflow-hidden rounded-s bg-superficie-2">
              <CintaEsquina />
            </span>
          </Especimen>
        </div>
      </Seccion>

      {/* ── Fotos y papeles ── */}
      <Seccion titulo="fotos y papeles">
        <div className="flex flex-wrap items-start gap-10 pt-8">
          <Especimen nombre="polaroid + pila + broche">
            <Polaroid src="/recortes/silla.png" alt="Silla de madera" pie="silla escandinava · $ 80.000" pila className="w-44">
              <Broche color="verde" />
            </Polaroid>
          </Especimen>
          <Especimen nombre="foto recorte + chinche">
            <span className="relative inline-block">
              <Chinche style={{ top: "-0.45rem", left: "14%" }} />
              <FotoRecorte src="/recortes/lampara.png" alt="Lámpara de escritorio" rot="1.5deg" className="w-36 bg-superficie-2 object-cover" style={{ aspectRatio: "1/1" }} />
            </span>
          </Especimen>
          <Especimen nombre="papel cuadriculado (ex halftone)">
            <PapelCuadriculado className="h-28 w-40" />
          </Especimen>
          <Especimen nombre="nota adhesiva">
            <Nota className="max-w-[13rem]">
              <p className="font-semibold leading-snug">regla de la casa: fotos reales, tratos claros.</p>
            </Nota>
          </Especimen>
          <Especimen nombre="trozo de papel (kraft / crema)">
            <div className="flex gap-4">
              <TrozoPapel variante="kraft" className="max-w-[11rem]">
                <p className="text-sm font-semibold">papel madera</p>
              </TrozoPapel>
              <TrozoPapel variante="crema" className="max-w-[11rem]">
                <p className="text-sm font-semibold">cartulina crema</p>
              </TrozoPapel>
            </div>
          </Especimen>
          <Especimen nombre="hoja de cuaderno">
            <HojaCuaderno className="max-w-[15rem]">
              <p className="text-sm">como una hoja arrancada, con renglones y margen.</p>
            </HojaCuaderno>
          </Especimen>
          <Especimen nombre="papel de fibras">
            <PapelFibras className="max-w-[15rem] rounded-s bg-superficie p-4">
              <p className="text-sm">textura de fibras encima del contenido.</p>
            </PapelFibras>
          </Especimen>
          <Especimen nombre="pila de papeles">
            <Pila className="w-40 rounded-s border border-linea bg-superficie p-4">
              <p className="text-sm font-semibold">lo de arriba de la pila</p>
            </Pila>
          </Especimen>
          <Especimen nombre="banda de papel rasgado">
            <BandaPapel className="w-72 px-6 py-8">
              <p className="text-sm font-semibold">sección con bordes rasgados arriba y abajo</p>
            </BandaPapel>
          </Especimen>
        </div>
      </Seccion>

      {/* ── Sujetadores ── */}
      <Seccion titulo="sujetadores (elegir UNO por pieza)">
        <div className="flex flex-wrap items-start gap-10 pt-8">
          <Especimen nombre="broche (tinta / verde / óxido)">
            <div className="flex gap-8 pt-4">
              {[undefined, "verde", "oxido"].map((c, i) => (
                <span key={i} className="relative block h-20 w-24 rounded-s bg-superficie-2">
                  <Broche color={c as "verde" | "oxido" | undefined} />
                </span>
              ))}
            </div>
          </Especimen>
          <Especimen nombre="chinche (óxido / verde / tinta)">
            <div className="flex gap-8">
              {[undefined, "verde", "tinta"].map((c, i) => (
                <span key={i} className="relative block h-16 w-16 rounded-s bg-superficie-2">
                  <Chinche color={c as "verde" | "tinta" | undefined} style={{ top: "-0.4rem", left: "40%" }} />
                </span>
              ))}
            </div>
          </Especimen>
          <Especimen nombre="clip de papel">
            <span className="relative block h-20 w-32 rounded-s border border-linea bg-superficie">
              <ClipPapel style={{ left: "1rem" }} />
            </span>
          </Especimen>
          <Especimen nombre="esquineros de álbum">
            <span className="relative block h-28 w-36 rounded-s bg-superficie-2">
              <Esquinero pos="tl" style={{ top: "-1px", left: "-1px" }} />
              <Esquinero pos="tr" style={{ top: "-1px", right: "-1px" }} />
              <Esquinero pos="br" style={{ bottom: "-1px", right: "-1px" }} />
              <Esquinero pos="bl" style={{ bottom: "-1px", left: "-1px" }} />
            </span>
          </Especimen>
          <Especimen nombre="botón de costura (verde / óxido / crema)">
            <div className="flex items-center gap-4">
              <BotonCostura />
              <BotonCostura color="oxido" />
              <BotonCostura color="crema" />
            </div>
          </Especimen>
        </div>
      </Seccion>

      {/* ── Adornos e hitos ── */}
      <Seccion titulo="adornos e hitos (lacre solo ceremonial)">
        <div className="flex flex-wrap items-center gap-10 pt-4">
          <Especimen nombre="moño vichy (óxido / verde chico)">
            <div className="flex items-center gap-6">
              <MonoVichy />
              <MonoVichy verde chico rot="4deg" />
            </div>
          </Especimen>
          <Especimen nombre="sello de lacre (verde / óxido / tinta)">
            <div className="flex items-center gap-6">
              <SelloLacre etiqueta="Sello de lacre verde con tick" />
              <SelloLacre color="oxido" rot="5deg" etiqueta="Sello de lacre óxido" />
              <SelloLacre color="tinta" grande etiqueta="Sello de lacre tinta grande" />
            </div>
          </Especimen>
          <Especimen nombre="flores prensadas (margarita / ramita / hojita)">
            <div className="flex items-center gap-6">
              <Flor tipo="margarita" />
              <Flor tipo="ramita" color="oxido" rot="-8deg" />
              <Flor tipo="hojita" rot="14deg" />
            </div>
          </Especimen>
          <Especimen nombre="destellos (mezclar 2-3 tamaños)">
            <div className="flex items-center gap-4">
              <Destello tam="grande" />
              <Destello color="verde" />
              <Destello tam="chico" color="tinta" />
            </div>
          </Especimen>
          <Especimen nombre="estrellas (sticker / cosida / garabato)">
            <div className="flex items-center gap-6">
              <Estrella />
              <Estrella variante="cosida" color="oxido" />
              <Estrella variante="garabato" color="tinta" chica />
            </div>
          </Especimen>
        </div>
      </Seccion>

      {/* ── Tipografía y tinta ── */}
      <Seccion titulo="tipografía y tinta">
        <div className="flex flex-wrap items-center gap-12 pt-4">
          <Especimen nombre="palabra ransom (máx. una por pantalla)">
            <span className="text-4xl">
              <RecortePalabra palabra="vendelo" />
            </span>
          </Especimen>
          <Especimen nombre="garabatos (flecha / espiral / estallido)">
            <div className="flex items-center gap-8">
              <Garabato tipo="flecha" />
              <Garabato tipo="espiral" color="verde" />
              <Garabato tipo="estallido" color="tinta" />
            </div>
          </Especimen>
          <Especimen nombre="tachado a mano (precio viejo)">
            <p className="font-etiqueta text-xl font-bold">
              <TachadoGarabato>$ 500.000</TachadoGarabato>{" "}
              <span className="text-verde-texto">$ 420.000</span>
            </p>
          </Especimen>
        </div>
      </Seccion>

      {/* ── Papel y correo ── */}
      <Seccion titulo="papel y correo">
        <div className="flex flex-wrap items-start gap-12 pt-8">
          <Especimen nombre="estampilla + matasellos">
            <span className="relative inline-block pr-16">
              <Estampilla avatar>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/recortes/mochila.png" alt="Mochila urbana" className="bg-superficie-2" />
              </Estampilla>
              <Matasellos
                arco="TRATO · BUENOS AIRES · CORREO DEL ÁLBUM"
                fecha="02 JUL"
                anio="2026"
                oxido
                className="absolute"
                style={{ left: "3rem", top: "-0.4rem" }}
              />
            </span>
          </Especimen>
          <Especimen nombre="frase pegada + firma">
            <FrasePegada firma="— cami, la plata">
              vendí la bici en dos días y la chica vino <b>verificada con dni</b>. cero vueltas.
            </FrasePegada>
          </Especimen>
          <Especimen nombre="sobre + lacre">
            <Sobre>
              <SelloLacre rot="4deg" />
            </Sobre>
          </Especimen>
          <Especimen nombre="tira de película">
            <TiraPelicula srcs={["/recortes/silla.png", "/recortes/lampara.png", "/recortes/planta.png"]} />
          </Especimen>
          <Especimen nombre="colgante de precio (dejar aire a la izquierda)">
            <div className="pl-8 pt-4">
              <Colgante grande>
                <span className="font-etiqueta text-xl font-bold">$ 145.000</span>
              </Colgante>
            </div>
          </Especimen>
          <Especimen nombre="ticket troquelado">
            <div className="flex flex-col items-start gap-3">
              <Ticket titulo="publicación destacada" detalle="7 días" />
              <Ticket titulo="boost" detalle="3 días" verde />
            </div>
          </Especimen>
          <Especimen nombre="recorte de producto (die-cut) ">
            <RecorteProducto src="/recortes/zapas-jordan.png" alt="" className="w-40" rot="-3deg" />
          </Especimen>
        </div>
      </Seccion>

      {/* ── Sellos de goma (pasaporte) ── */}
      <Seccion titulo="sellos de goma (pasaporte de reputación)">
        <div className="flex flex-wrap items-center gap-8 pt-4">
          <SelloGoma texto="VERIFICADA CON DNI · TRATO ·" etiqueta="Sello: verificada con DNI" />
          <SelloGoma texto="VENTAS CERRADAS · TRATO ·" centro="48" variante="tinta" rot="6deg" etiqueta="Sello: 48 ventas cerradas" />
          <SelloGoma texto="MIEMBRO DESDE · TRATO ·" centro="2024" variante="oxido" rot="-5deg" etiqueta="Sello: miembro desde 2024" />
          <SelloGoma texto="PRÓXIMO SELLO · 50 VENTAS ·" centro="50" variante="tinta" pendiente rot="9deg" etiqueta="Próximo sello: 50 ventas (en camino)" />
        </div>
        <p className="mt-4 max-w-[52ch] text-sm text-tinta-2">
          El sello punteado es el logro que viene: así se ve el pasaporte de un usuario nuevo
          (verificación estampada, el resto pendiente).
        </p>
      </Seccion>
    </div>
  );
}

function Seccion({ titulo, children }: { titulo: string; children: React.ReactNode }) {
  return (
    <section>
      <h2 className="border-b border-linea pb-2 font-etiqueta text-xs uppercase tracking-etiqueta text-tinta-2">
        {titulo}
      </h2>
      {children}
    </section>
  );
}

function Especimen({ nombre, children }: { nombre: string; children: React.ReactNode }) {
  return (
    <figure className="space-y-3">
      {children}
      <figcaption className="font-etiqueta text-[11px] uppercase tracking-[0.06em] text-tinta-3">
        {nombre}
      </figcaption>
    </figure>
  );
}
