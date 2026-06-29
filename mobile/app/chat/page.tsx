"use client";

import { Suspense, useEffect, useState, type ComponentProps, type ReactNode } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, ImageOff } from "lucide-react";
import type { VerificationStatus } from "@prisma/client";
import { Avatar } from "@/components/ui/Avatar";
import { VerificationBadge } from "@/components/VerificationBadge";
import { ChatThread } from "@/components/chat/ChatThread";
import { formatPrice } from "@/lib/utils";

// Tipos derivados de las props de ChatThread (sin importar sus internals).
type ThreadProps = ComponentProps<typeof ChatThread>;

type Header = {
  id: string;
  meId: string;
  unlocked: boolean;
  buyerRating: ThreadProps["buyerRating"];
  listing: { id: string; title: string; price: number; status: string; image: string | null };
  other: { id: string; firstName: string; lastName: string; avatarUrl: string | null; verification: VerificationStatus };
};

function Msg({ children }: { children: ReactNode }) {
  return <main className="mx-auto max-w-3xl p-6 pb-24 text-center text-gray-500 dark:text-stone-400">{children}</main>;
}

function ChatInner() {
  const id = useSearchParams().get("id");
  const [header, setHeader] = useState<Header | null>(null);
  const [messages, setMessages] = useState<ThreadProps["initialMessages"]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;
    let active = true;
    Promise.all([
      fetch(`/api/conversations/${id}`).then((r) => (r.ok ? r.json() : Promise.reject(r.status))),
      fetch(`/api/conversations/${id}/messages`).then((r) => (r.ok ? r.json() : { messages: [] })),
    ])
      .then(([h, m]) => {
        if (!active) return;
        setHeader(h);
        setMessages(m.messages ?? []);
        setLoading(false);
      })
      .catch((s) => {
        if (!active) return;
        setError(s === 401 ? "Ingresá para ver tus mensajes." : s === 403 ? "No autorizado." : "No encontramos la conversación.");
        setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [id]);

  if (!id) return <Msg>Falta la conversación.</Msg>;
  if (loading) return <Msg>Cargando…</Msg>;
  if (error || !header) return <Msg>{error ?? "Error"}</Msg>;

  return (
    <div className="mx-auto flex h-[calc(100dvh-4.5rem)] max-w-3xl flex-col px-4 py-3">
      {/* Encabezado */}
      <div className="mb-3 flex items-center gap-3 border-b border-line dark:border-stone-800 pb-3">
        <Link href="/mensajes" className="rounded-lg p-1.5 text-gray-500 dark:text-stone-400">
          <ArrowLeft className="h-5 w-5" />
        </Link>
        <Avatar
          firstName={header.other.firstName}
          lastName={header.other.lastName}
          src={header.other.avatarUrl}
          size={40}
        />
        <div className="min-w-0 flex-1">
          <p className="truncate font-medium">
            {header.other.firstName} {header.other.lastName}
          </p>
          <VerificationBadge status={header.other.verification} />
        </div>
        <Link
          href={`/articulos/${header.listing.id}`}
          className="flex items-center gap-2 rounded-lg border border-line dark:border-stone-800 p-1.5"
        >
          <div className="h-9 w-9 overflow-hidden rounded bg-surface-sunken dark:bg-stone-800">
            {header.listing.image ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={header.listing.image} alt="" className="h-full w-full object-cover" />
            ) : (
              <div className="flex h-full w-full items-center justify-center text-gray-300 dark:text-stone-600">
                <ImageOff className="h-4 w-4" />
              </div>
            )}
          </div>
          <div className="hidden sm:block">
            <p className="max-w-[140px] truncate text-xs font-medium">{header.listing.title}</p>
            <p className="text-xs text-gray-500 dark:text-stone-400">{formatPrice(header.listing.price)}</p>
          </div>
        </Link>
      </div>

      <ChatThread
        conversationId={header.id}
        meId={header.meId}
        initialMessages={messages}
        unlocked={header.unlocked}
        buyerRating={header.buyerRating}
        disabled={header.listing.status === "DELETED"}
        className="min-h-0 flex-1"
      />
    </div>
  );
}

export default function ChatPage() {
  return (
    <Suspense fallback={<Msg>Cargando…</Msg>}>
      <ChatInner />
    </Suspense>
  );
}
