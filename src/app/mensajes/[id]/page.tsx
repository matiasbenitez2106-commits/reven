import { redirect, notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, ImageOff } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { ChatThread } from "@/components/chat/ChatThread";
import { Avatar } from "@/components/ui/Avatar";
import { Estampilla } from "@/components/scrapbook";
import { VerificationBadge } from "@/components/VerificationBadge";
import { formatPrice, formatRelative } from "@/lib/utils";
import { resolveConversationUnlocked } from "@/lib/conversation-unlock";
import { getBuyerRatings } from "@/lib/listings";

export const metadata = { title: "Conversación" };

export default async function ConversationPage({ params }: { params: { id: string } }) {
  const user = await getCurrentUser();
  if (!user) redirect("/ingresar");

  const convo = await prisma.conversation.findUnique({
    where: { id: params.id },
    include: {
      listing: {
        select: {
          id: true,
          title: true,
          price: true,
          status: true,
          soldToId: true,
          images: { orderBy: { position: "asc" }, take: 1 },
        },
      },
      buyer: { select: { id: true, firstName: true, lastName: true, avatarUrl: true, verification: true } },
      seller: { select: { id: true, firstName: true, lastName: true, avatarUrl: true, verification: true } },
      messages: {
        orderBy: { createdAt: "asc" },
        take: 200,
        include: {
          offer: {
            select: {
              id: true,
              amount: true,
              status: true,
              proposedById: true,
              buyerId: true,
              sellerId: true,
              expiresAt: true,
            },
          },
        },
      },
    },
  });

  if (!convo) notFound();
  if (convo.buyerId !== user.id && convo.sellerId !== user.id) redirect("/mensajes");

  const other = convo.buyerId === user.id ? convo.seller : convo.buyer;
  const thumb = convo.listing.images[0]?.url ?? null;

  // Marca como leídos los mensajes entrantes al abrir
  await prisma.message.updateMany({
    where: { conversationId: convo.id, senderId: { not: user.id }, readAt: null },
    data: { readAt: new Date() },
  });

  const initialMessages = convo.messages.map((m) => ({
    id: m.id,
    kind: m.kind,
    body: m.body,
    senderId: m.senderId,
    createdAt: m.createdAt.toISOString(),
    offer: m.offer
      ? { ...m.offer, expiresAt: m.offer.expiresAt.toISOString() }
      : null,
  }));

  // ¿Trato cerrado con este comprador? Si sí, el contacto se destraba (I12).
  const unlocked = await resolveConversationUnlocked({
    listingId: convo.listingId,
    buyerId: convo.buyerId,
    soldToId: convo.listing.soldToId,
  });

  // Reputación COMO COMPRADOR del comprador del hilo (1 query): el card de oferta
  // se la muestra al vendedor, justo donde acepta. Solo si tiene reseñas.
  const br = (await getBuyerRatings([convo.buyerId])).get(convo.buyerId);
  const buyerRating = br && br.count > 0 ? { rating: br.rating ?? 0, count: br.count } : null;

  // Bandeja para el panel izquierdo (solo desktop ≥900px), como el prototipo.
  const convos = await prisma.conversation.findMany({
    where: { OR: [{ buyerId: user.id }, { sellerId: user.id }] },
    include: {
      listing: { select: { title: true, images: { orderBy: { position: "asc" }, take: 1 } } },
      buyer: { select: { id: true, firstName: true, lastName: true, avatarUrl: true } },
      seller: { select: { id: true, firstName: true, lastName: true, avatarUrl: true } },
      messages: { orderBy: { createdAt: "desc" }, take: 1 },
    },
    orderBy: { updatedAt: "desc" },
    take: 30,
  });

  return (
    <div className="mx-auto flex h-[calc(100dvh-4rem)] w-full max-w-6xl flex-col pb-16 sm:pb-0 md:px-6 md:py-5">
      <div className="app-caja">
        {/* ── Panel bandeja (desktop) ── */}
        <aside className="panel-lista" aria-label="Tus conversaciones">
          <div className="lista-cabecera">
            <p className="antetitulo">bandeja — {String(convos.length).padStart(2, "0")}</p>
            <h2 className="titulo mt-1.5">mensajes</h2>
          </div>
          <div className="lista-scroll">
            {convos.map((c) => {
              const o = c.buyerId === user.id ? c.seller : c.buyer;
              const last = c.messages[0];
              const t = c.listing.images[0]?.url ?? null;
              return (
                <Link key={c.id} href={`/mensajes/${c.id}`} className={`conv ${c.id === convo.id ? "conv--activa" : ""}`}>
                  <Avatar firstName={o.firstName} lastName={o.lastName} src={o.avatarUrl} size={40} />
                  <div className="conv-medio">
                    <div className="conv-fila">
                      <p className="conv-nombre truncate">
                        {o.firstName} {o.lastName}
                      </p>
                      {last && <span className="conv-hora">{formatRelative(last.createdAt)}</span>}
                    </div>
                    <div className="conv-ultimo">
                      <p>{last ? last.body : c.listing.title}</p>
                    </div>
                  </div>
                  {t && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={t} alt="" className="conv-thumb !h-9 !w-9" />
                  )}
                </Link>
              );
            })}
          </div>
        </aside>

        {/* ── Panel chat ── */}
        <section className="panel-chat">
          <div className="chat-cabecera">
            <Link
              href="/mensajes"
              className="shrink-0 rounded-pastilla p-1.5 text-tinta-2 transition hover:bg-superficie-2 hover:text-tinta md:hidden"
              aria-label="Volver a mensajes"
            >
              <ArrowLeft className="h-5 w-5" />
            </Link>
            <Estampilla rot="-2deg" className="shrink-0">
              <Avatar firstName={other.firstName} lastName={other.lastName} src={other.avatarUrl} size={38} />
            </Estampilla>
            <div className="min-w-0 flex-1">
              <p className="truncate font-bold tracking-[-0.02em]">
                {other.firstName} {other.lastName}
              </p>
              <VerificationBadge status={other.verification} />
            </div>
          </div>

          <Link href={`/articulos/${convo.listing.id}`} className="chat-contexto group">
            {thumb ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={thumb} alt="" className="contexto-thumb" />
            ) : (
              <span className="contexto-thumb grid place-items-center text-tinta-3">
                <ImageOff className="h-4 w-4" />
              </span>
            )}
            <div className="flex min-w-0 flex-1 flex-wrap items-baseline gap-x-3 gap-y-0.5">
              <p className="truncate text-sm font-semibold">{convo.listing.title}</p>
              <span className="font-etiqueta text-sm font-bold">{formatPrice(Number(convo.listing.price))}</span>
            </div>
            <span className="ver-publicacion">ver publicación →</span>
          </Link>

          <ChatThread
            conversationId={convo.id}
            meId={user.id}
            initialMessages={initialMessages}
            unlocked={unlocked}
            buyerRating={buyerRating}
            disabled={convo.listing.status === "DELETED"}
            className="min-h-0 flex-1 px-3 pb-3 md:px-5"
          />
        </section>
      </div>
    </div>
  );
}
