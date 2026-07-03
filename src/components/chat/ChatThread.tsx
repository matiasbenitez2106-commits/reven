"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Send, Tag, Star, ShieldCheck } from "lucide-react";
import type { OfferStatus } from "@prisma/client";
import { cn, hideContactInfo, hasContactInfo, formatPrice } from "@/lib/utils";
import { actorRole, proposerRole, canActOnOffer, isOfferExpired } from "@/lib/offers";
import { OfferActionButtons } from "@/components/offers/OfferActionButtons";
import { SAFETY_TIPS } from "@/lib/safety";

interface OfferInfo {
  id: string;
  amount: number;
  status: OfferStatus;
  proposedById: string;
  buyerId: string;
  sellerId: string;
  expiresAt: string;
}

interface Msg {
  id: string;
  kind: "TEXT" | "OFFER";
  body: string;
  senderId: string;
  createdAt: string;
  offer?: OfferInfo | null;
}

const POLL_MS = 4000;

// Estado de la oferta → piel del prototipo. Una PENDING vencida a las 48hs se
// muestra como "Vencida" (misma regla de siempre; el cálculo no cambia).
// variante: "vigente" (borde 2px + cinta), "aceptada" (borde verde),
// "atenuada" (papel punteado: rechazada/vencida/cancelada/contraofertada).
function offerStatusMeta(status: OfferStatus, expired: boolean) {
  const s = status === "PENDING" && expired ? "EXPIRED" : status;
  switch (s) {
    case "PENDING":
      return { label: "pendiente", variante: "vigente" as const, cls: "bg-verde-tinte text-verde-texto" };
    case "ACCEPTED":
      return { label: "aceptada · trato hecho", variante: "aceptada" as const, cls: "bg-verde text-white" };
    case "REJECTED":
      return { label: "rechazada", variante: "atenuada" as const, cls: "bg-oxido-tinte text-oxido-texto" };
    case "COUNTERED":
      return { label: "contraofertada", variante: "atenuada" as const, cls: "bg-superficie-2 text-tinta-2" };
    case "CANCELLED":
      return { label: "cancelada", variante: "atenuada" as const, cls: "bg-superficie-2 text-tinta-2" };
    default:
      return { label: "vencida (48 hs)", variante: "atenuada" as const, cls: "bg-superficie-2 text-tinta-2" };
  }
}

export function ChatThread({
  conversationId,
  meId,
  initialMessages,
  unlocked = false,
  buyerRating = null,
  disabled,
  className,
}: {
  conversationId: string;
  meId: string;
  initialMessages: Msg[];
  unlocked?: boolean;
  // Reputación COMO COMPRADOR del comprador del hilo (o null si no tiene reseñas).
  // El card de oferta se la muestra SOLO al vendedor.
  buyerRating?: { rating: number; count: number } | null;
  disabled?: boolean;
  className?: string;
}) {
  const [messages, setMessages] = useState<Msg[]>(initialMessages);
  const [text, setText] = useState("");
  const [sending, setSending] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);
  const lastAtRef = useRef<string>(initialMessages.at(-1)?.createdAt ?? "");

  useEffect(() => {
    if (messages.length) lastAtRef.current = messages[messages.length - 1].createdAt;
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // Polling (MVP). Para tiempo real usar Supabase Realtime / Pusher / Ably.
  useEffect(() => {
    const interval = setInterval(async () => {
      const after = lastAtRef.current;
      const url = `/api/conversations/${conversationId}/messages${
        after ? `?after=${encodeURIComponent(after)}` : ""
      }`;
      const res = await fetch(url);
      if (!res.ok) return;
      const j = await res.json();
      if (j.messages?.length) {
        setMessages((prev) => {
          const ids = new Set(prev.map((m) => m.id));
          const add = j.messages.filter((m: Msg) => !ids.has(m.id));
          return add.length ? [...prev, ...add] : prev;
        });
      }
    }, POLL_MS);
    return () => clearInterval(interval);
  }, [conversationId]);

  async function send(e: React.FormEvent) {
    e.preventDefault();
    const body = text.trim();
    if (!body || sending) return;
    setSending(true);
    try {
      const res = await fetch(`/api/conversations/${conversationId}/messages`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ body }),
      });
      if (res.ok) {
        const m: Msg = await res.json();
        setMessages((prev) => (prev.some((x) => x.id === m.id) ? prev : [...prev, m]));
        setText("");
      }
    } finally {
      setSending(false);
    }
  }

  // Re-fetch del hilo COMPLETO: tras aceptar/rechazar/contraofertar, el actor ve
  // el card con su nuevo estado al instante (la otra parte, al recargar/pollear).
  async function refetch() {
    const res = await fetch(`/api/conversations/${conversationId}/messages`);
    if (!res.ok) return;
    const j = await res.json();
    if (Array.isArray(j.messages)) setMessages(j.messages);
  }

  // Nota sutil (solo si está locked): ¿algún mensaje TEXT tiene contacto enmascarado?
  // Los cards de oferta nunca cuentan (sus montos no se enmascaran).
  const anyMasked = !unlocked && messages.some((m) => m.kind !== "OFFER" && hasContactInfo(m.body));

  return (
    <div className={cn("flex flex-col", className)}>
      <div className="flex-1 space-y-2 overflow-y-auto p-1">
        {messages.length === 0 && (
          <p className="py-8 text-center text-sm text-gray-400 dark:text-stone-500">
            Todavía no hay mensajes. ¡Escribí el primero!
          </p>
        )}
        {messages.map((m) => {
          const mine = m.senderId === meId;
          const time = new Date(m.createdAt).toLocaleTimeString("es-AR", {
            hour: "2-digit",
            minute: "2-digit",
          });

          // ── Card de OFERTA (la negociación vive en el chat) ──
          if (m.kind === "OFFER" && m.offer) {
            const offer = m.offer;
            const expired = isOfferExpired(offer.status, new Date(offer.expiresAt), new Date());
            const meta = offerStatusMeta(offer.status, expired);
            const actor = actorRole(offer, meId);
            const proposer = proposerRole(offer);
            // El ★ del comprador se lo mostramos al VENDEDOR (quien acepta), no al
            // propio comprador sobre su oferta.
            const viewerIsSeller = meId === offer.sellerId;
            // Solo se puede actuar si la publi está disponible (no DELETED) y la
            // oferta NO venció (48hs). El server ya rechazaba actuar sobre vencidas
            // (marca EXPIRED + 409); ahora la UI tampoco ofrece los botones.
            const can = (action: "accept" | "reject" | "counter" | "cancel") =>
              !disabled && !expired && actor !== null &&
              canActOnOffer({ status: offer.status, proposer, actor, action });
            const canAccept = can("accept");
            const canReject = can("reject");
            const canCounter = can("counter");
            const canCancel = can("cancel");
            const showButtons = canAccept || canReject || canCounter || canCancel;

            const atenuada = meta.variante === "atenuada";
            return (
              <div key={m.id} className={cn("flex py-1", mine ? "justify-end" : "justify-start")}>
                <div
                  className={cn(
                    "oferta-chat",
                    meta.variante === "vigente" && "oferta-chat--vigente",
                    meta.variante === "aceptada" && "oferta-chat--aceptada",
                    atenuada && "oferta-chat--atenuada"
                  )}
                >
                  {/* La oferta vigente es un papel pegado con cinta (prototipo) */}
                  {meta.variante === "vigente" && (
                    <span className="cinta pointer-events-none" aria-hidden="true" />
                  )}
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="font-etiqueta text-[0.6875rem] uppercase tracking-[0.06em] text-tinta-2">
                        <Tag className="mr-1 inline h-3 w-3" aria-hidden="true" />
                        {mine ? "tu oferta" : "oferta"}
                      </p>
                      {/* El monto NUNCA pasa por hideContactInfo (I4 solo enmascara TEXT). */}
                      <p
                        className={cn(
                          "font-etiqueta font-bold leading-tight",
                          meta.variante === "vigente" ? "my-1 text-[2rem]" : "text-lg",
                          atenuada && "text-tinta-2 line-through"
                        )}
                      >
                        {formatPrice(offer.amount)}
                      </p>
                      {/* Reputación del comprador, solo para el vendedor y si tiene reseñas. */}
                      {viewerIsSeller && buyerRating && (
                        <span className="mt-0.5 inline-flex items-center gap-0.5 font-etiqueta text-[11px] text-tinta-2">
                          <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                          {buyerRating.rating.toLocaleString("es-AR", {
                            minimumFractionDigits: 1,
                            maximumFractionDigits: 1,
                          })}
                          <span>({buyerRating.count})</span>
                        </span>
                      )}
                    </div>
                    <span
                      className={cn(
                        "shrink-0 rounded-pastilla px-2 py-0.5 font-etiqueta text-[0.6875rem] font-semibold uppercase tracking-[0.06em]",
                        meta.cls
                      )}
                    >
                      {meta.label}
                    </span>
                  </div>

                  {showButtons && (
                    <div className="oferta-estado">
                      <OfferActionButtons
                        offerId={offer.id}
                        canAccept={canAccept}
                        canReject={canReject}
                        canCounter={canCounter}
                        canCancel={canCancel}
                        onDone={refetch}
                      />
                    </div>
                  )}

                  <p className="mt-1.5 font-etiqueta text-[10px] uppercase tracking-[0.05em] text-tinta-2">
                    {time}
                  </p>
                </div>
              </div>
            );
          }

          // ── Mensaje de TEXTO ──
          return (
            <div key={m.id} className={cn("flex", mine ? "justify-end" : "justify-start")}>
              <div
                className={cn(
                  "max-w-[75%] rounded-2xl px-3.5 py-2 text-sm leading-relaxed",
                  mine
                    ? "rounded-br-s bg-tinta text-papel"
                    : "rounded-bl-s border border-linea bg-superficie text-tinta"
                )}
              >
                {/* Enmascaramos AL MOSTRAR salvo que el trato esté acordado (unlocked).
                    El Message original queda CRUDO en la DB siempre (invariante de I4). */}
                <p className="whitespace-pre-wrap break-words">
                  {unlocked ? m.body : hideContactInfo(m.body)}
                </p>
                <p
                  className={cn(
                    "mt-0.5 font-etiqueta text-[10px]",
                    mine ? "text-papel opacity-70" : "text-tinta-2"
                  )}
                >
                  {time}
                </p>
              </div>
            </div>
          );
        })}
        <div ref={bottomRef} />
      </div>

      {unlocked ? (
        <p className="mt-1 px-1 text-[11px] text-green-700 dark:text-green-400">
          Trato acordado ✅ Ya pueden compartir su contacto para coordinar la entrega. Cuidá
          tus datos y encontrate en un lugar seguro.
        </p>
      ) : anyMasked ? (
        <p className="mt-1 px-1 text-[11px] text-gray-400 dark:text-stone-500">
          Por tu seguridad, los datos de contacto se ocultan — hacé el trato dentro de Trato.
        </p>
      ) : null}

      {/* Recordatorio sutil de entrega segura: aparece solo con el trato acordado
          (lo ven las dos partes). Tono muy bajo para no competir con la nota verde
          ni con el card de la oferta. */}
      {unlocked && (
        <div className="mt-1.5 rounded-lg border border-line/70 dark:border-stone-800 bg-surface-sunken/50 dark:bg-stone-800/40 px-3 py-2">
          <p className="flex items-center gap-1.5 text-[11px] font-medium text-gray-500 dark:text-stone-400">
            <ShieldCheck className="h-3.5 w-3.5" /> Entrega segura
          </p>
          <ul className="mt-1 space-y-0.5">
            {SAFETY_TIPS.filter((t) => t.short).map((t) => (
              <li key={t.text} className="flex items-start gap-1.5 text-[11px] text-gray-500 dark:text-stone-400">
                <span className="mt-[6px] h-1 w-1 shrink-0 rounded-full bg-gray-300 dark:bg-stone-600" />
                {t.short}
              </li>
            ))}
          </ul>
          <Link
            href="/seguridad"
            className="mt-1 inline-block text-[11px] font-medium text-brand-700 hover:underline dark:text-brand-300"
          >
            Más consejos de seguridad →
          </Link>
        </div>
      )}

      <form onSubmit={send} className="mt-2 flex items-center gap-2 border-t border-line dark:border-stone-800 pt-3">
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          disabled={disabled}
          placeholder={disabled ? "No disponible" : "Escribí un mensaje..."}
          className="input"
        />
        <button
          type="submit"
          disabled={disabled || sending || !text.trim()}
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-pastilla bg-verde text-white transition hover:bg-verde-profundo active:scale-[0.97] disabled:opacity-45"
          aria-label="Enviar"
        >
          <Send className="h-4 w-4" />
        </button>
      </form>
    </div>
  );
}
