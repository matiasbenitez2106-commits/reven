import { notFound } from "next/navigation";
import { ArrowLeft, ImageOff } from "lucide-react";
import { ChatThread } from "@/components/chat/ChatThread";
import { Avatar } from "@/components/ui/Avatar";
import { Estampilla, Sobre, SelloLacre } from "@/components/scrapbook";

export const metadata = { title: "Mensajes (dev)", robots: { index: false, follow: false } };

// Muestrario del chat con los 4 ESTADOS de oferta (pendiente / aceptada /
// rechazada / vencida) sobre los componentes REALES (ChatThread + permisos +
// cálculo de vencimiento de 48hs). Mensajes sintéticos: no toca la base ni
// exige sesión. SOLO desarrollo: en producción devuelve 404.
export default function DevMensajesPage() {
  if (process.env.NODE_ENV === "production") notFound();

  const ahora = Date.now();
  const hace = (min: number) => new Date(ahora - min * 60_000).toISOString();
  const en = (hs: number) => new Date(ahora + hs * 3_600_000).toISOString();

  // Yo soy la VENDEDORA del hilo → la oferta pendiente me muestra los botones
  // reales de aceptar/contraofertar/rechazar (permisos de canActOnOffer).
  const YO = "vendedora-demo";
  const OTRO = "comprador-demo";
  const base = { buyerId: OTRO, sellerId: YO };

  const mensajes = [
    { id: "m1", kind: "TEXT" as const, body: "hola! sigue disponible el tocadiscos?", senderId: OTRO, createdAt: hace(300), offer: null },
    { id: "m2", kind: "TEXT" as const, body: "sí! está impecable, lo usé muy poco", senderId: YO, createdAt: hace(290), offer: null },
    {
      id: "m3", kind: "OFFER" as const, body: "Oferta: $ 500.000", senderId: OTRO, createdAt: hace(280),
      offer: { id: "o1", amount: 500000, status: "REJECTED" as const, proposedById: OTRO, ...base, expiresAt: en(48) },
    },
    {
      id: "m4", kind: "OFFER" as const, body: "Oferta: $ 480.000", senderId: OTRO, createdAt: hace(240),
      offer: { id: "o2", amount: 480000, status: "PENDING" as const, proposedById: OTRO, ...base, expiresAt: hace(60) },
    },
    { id: "m5", kind: "TEXT" as const, body: "se me pasó! seguís interesado?", senderId: YO, createdAt: hace(30), offer: null },
    {
      id: "m6", kind: "OFFER" as const, body: "Oferta: $ 550.000", senderId: OTRO, createdAt: hace(10),
      offer: { id: "o3", amount: 550000, status: "PENDING" as const, proposedById: OTRO, ...base, expiresAt: en(47) },
    },
    {
      id: "m7", kind: "OFFER" as const, body: "Oferta: $ 560.000", senderId: OTRO, createdAt: hace(2),
      offer: { id: "o4", amount: 560000, status: "ACCEPTED" as const, proposedById: OTRO, ...base, expiresAt: en(40) },
    },
  ];

  return (
    <div className="mx-auto max-w-6xl space-y-10 px-4 py-8">
      <header>
        <p className="antetitulo">dev — mensajes (estados de oferta sintéticos)</p>
        <h1 className="titulo mt-2">rechazada · vencida (48hs) · pendiente con acciones · aceptada</h1>
        <p className="mt-1 text-sm text-tinta-2">
          Los botones de la pendiente son los reales (pegar a la API sin sesión da error — es esperado).
        </p>
      </header>

      <div className="app-caja" style={{ height: "40rem" }}>
        <aside className="panel-lista" aria-label="Bandeja demo">
          <div className="lista-cabecera">
            <p className="antetitulo">bandeja — 02</p>
            <h2 className="titulo mt-1.5">mensajes</h2>
          </div>
          <div className="lista-scroll">
            <span className="conv conv--activa">
              <Avatar firstName="Compra" lastName="Dora" size={40} />
              <span className="conv-medio">
                <span className="conv-fila">
                  <span className="conv-nombre">Compra Dora</span>
                  <span className="conv-hora">hace 2 min</span>
                </span>
                <span className="conv-ultimo"><p>Oferta: $ 560.000</p><span className="punto-noleido" /></span>
              </span>
            </span>
            <span className="conv">
              <Avatar firstName="Otro" lastName="Usuario" size={40} />
              <span className="conv-medio">
                <span className="conv-fila">
                  <span className="conv-nombre">Otro Usuario</span>
                  <span className="conv-hora">ayer</span>
                </span>
                <span className="conv-ultimo"><p>dale, lo vemos el sábado</p></span>
              </span>
            </span>
          </div>
        </aside>

        <section className="panel-chat">
          <div className="chat-cabecera">
            <span className="shrink-0 rounded-pastilla p-1.5 text-tinta-2 md:hidden">
              <ArrowLeft className="h-5 w-5" />
            </span>
            <Estampilla rot="-2deg" className="shrink-0">
              <Avatar firstName="Compra" lastName="Dora" size={38} />
            </Estampilla>
            <div className="min-w-0 flex-1">
              <p className="truncate font-bold tracking-[-0.02em]">Compra Dora</p>
              <p className="etiqueta">demo</p>
            </div>
          </div>
          <div className="chat-contexto">
            <span className="contexto-thumb grid place-items-center text-tinta-3">
              <ImageOff className="h-4 w-4" />
            </span>
            <div className="flex min-w-0 flex-1 flex-wrap items-baseline gap-x-3">
              <p className="truncate text-sm font-semibold">tocadiscos vintage</p>
              <span className="font-etiqueta text-sm font-bold">$ 580.000</span>
            </div>
            <span className="ver-publicacion">ver publicación →</span>
          </div>
          <ChatThread
            conversationId="demo"
            meId={YO}
            initialMessages={mensajes}
            className="min-h-0 flex-1 px-3 pb-3 md:px-5"
          />
        </section>
      </div>

      {/* Bandeja vacía (el estado real de /mensajes sin conversaciones) */}
      <section>
        <p className="antetitulo">bandeja vacía</p>
        <div className="card mt-4 flex max-w-xl flex-col items-center gap-4 p-12 text-center">
          <Sobre>
            <SelloLacre rot="4deg" />
          </Sobre>
          <p className="font-semibold">todavía no hay cartas</p>
          <p className="max-w-[36ch] text-sm text-tinta-2">
            Cuando contactes a un vendedor (o te contacten), la conversación aparece acá.
          </p>
        </div>
      </section>
    </div>
  );
}
