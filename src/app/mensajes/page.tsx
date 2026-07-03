import Link from "next/link";
import { redirect } from "next/navigation";
import { ImageOff } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { Avatar } from "@/components/ui/Avatar";
import { Sobre, SelloLacre } from "@/components/scrapbook";
import { formatRelative, hideContactInfo } from "@/lib/utils";
import { resolveUnlockedConversations } from "@/lib/conversation-unlock";

export const metadata = { title: "Mensajes" };

export default async function MessagesPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/ingresar");

  const convos = await prisma.conversation.findMany({
    where: { OR: [{ buyerId: user.id }, { sellerId: user.id }] },
    include: {
      listing: { select: { title: true, soldToId: true, images: { orderBy: { position: "asc" }, take: 1 } } },
      buyer: { select: { id: true, firstName: true, lastName: true, avatarUrl: true } },
      seller: { select: { id: true, firstName: true, lastName: true, avatarUrl: true } },
      messages: { orderBy: { createdAt: "desc" }, take: 1 },
    },
    orderBy: { updatedAt: "desc" },
  });

  const ids = convos.map((c) => c.id);
  const unread = ids.length
    ? await prisma.message.groupBy({
        by: ["conversationId"],
        where: { conversationId: { in: ids }, senderId: { not: user.id }, readAt: null },
        _count: { _all: true },
      })
    : [];
  const unreadMap = new Map(unread.map((u) => [u.conversationId, u._count._all]));

  // Unlock del contacto por conversación (I12), en 1 query batch (sin N+1).
  const unlockedSet = await resolveUnlockedConversations(
    convos.map((c) => ({
      id: c.id,
      listingId: c.listingId,
      buyerId: c.buyerId,
      soldToId: c.listing.soldToId,
    }))
  );

  const numero = String(convos.length).padStart(2, "0");

  return (
    <div className="mx-auto w-full max-w-2xl px-4 py-6">
      <div className="lista-cabecera !border-b-0 !p-0 pb-2">
        <p className="antetitulo">bandeja — {numero}</p>
        <h1 className="titulo mt-1.5">mensajes</h1>
      </div>

      {convos.length === 0 ? (
        <div className="card mt-6 flex flex-col items-center gap-4 p-12 text-center">
          <Sobre>
            <SelloLacre rot="4deg" />
          </Sobre>
          <p className="font-semibold">todavía no hay cartas</p>
          <p className="max-w-[36ch] text-sm text-tinta-2">
            Cuando contactes a un vendedor (o te contacten), la conversación aparece acá.
          </p>
        </div>
      ) : (
        <div className="mt-5 overflow-hidden rounded-m border border-linea bg-superficie shadow-tarjeta">
          {convos.map((c) => {
            const other = c.buyerId === user.id ? c.seller : c.buyer;
            const last = c.messages[0];
            const unreadCount = unreadMap.get(c.id) ?? 0;
            const thumb = c.listing.images[0]?.url ?? null;
            return (
              <Link
                key={c.id}
                href={`/mensajes/${c.id}`}
                className={`conv ${unreadCount > 0 ? "conv--noleido" : ""}`}
              >
                <Avatar firstName={other.firstName} lastName={other.lastName} src={other.avatarUrl} size={44} />
                <div className="conv-medio">
                  <div className="conv-fila">
                    <p className="conv-nombre truncate">
                      {other.firstName} {other.lastName}
                    </p>
                    {last && <span className="conv-hora">{formatRelative(last.createdAt)}</span>}
                  </div>
                  <p className="truncate font-etiqueta text-[0.6875rem] uppercase tracking-[0.05em] text-tinta-3">
                    {c.listing.title}
                  </p>
                  {last && (
                    <div className="conv-ultimo">
                      <p>
                        {last.senderId === user.id ? "Vos: " : ""}
                        {/* Las ofertas ("Oferta: $X") van crudas: I4 solo enmascara TEXT. */}
                        {last.kind === "OFFER" || unlockedSet.has(c.id)
                          ? last.body
                          : hideContactInfo(last.body)}
                      </p>
                      {unreadCount > 0 && <span className="punto-noleido" aria-label={`${unreadCount} sin leer`} />}
                    </div>
                  )}
                </div>
                {thumb ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={thumb} alt="" className="conv-thumb" />
                ) : (
                  <span className="conv-thumb grid place-items-center text-tinta-3">
                    <ImageOff className="h-4 w-4" />
                  </span>
                )}
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
