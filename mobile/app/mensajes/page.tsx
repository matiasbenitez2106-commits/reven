"use client";

import { useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import { MessageCircle } from "lucide-react";
import type { VerificationStatus } from "@prisma/client";
import { useAuth } from "@mobile/context/AuthProvider";
import { Avatar } from "@/components/ui/Avatar";
import { Badge } from "@/components/ui/Badge";
import { formatRelative, hideContactInfo } from "@/lib/utils";

type Convo = {
  id: string;
  listing: { id: string; title: string; status: string; image: string | null };
  other: { id: string; name: string; avatarUrl: string | null; verification: VerificationStatus };
  lastMessage: { kind: string; body: string; createdAt: string; mine: boolean } | null;
  unread: number;
  updatedAt: string;
};

function Wrap({ children }: { children: ReactNode }) {
  return (
    <main className="mx-auto max-w-2xl p-4 pb-24">
      <h1 className="mb-4 text-2xl font-bold">Mensajes</h1>
      {children}
    </main>
  );
}

export default function MensajesPage() {
  const { status } = useAuth();
  const [convos, setConvos] = useState<Convo[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (status !== "authenticated") return;
    let active = true;
    fetch("/api/conversations")
      .then((r) => (r.ok ? r.json() : { conversations: [] }))
      .then((d) => {
        if (active) {
          setConvos(d.conversations ?? []);
          setLoading(false);
        }
      })
      .catch(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, [status]);

  if (status === "loading") {
    return <Wrap><p className="py-8 text-center text-gray-500 dark:text-stone-400">Cargando…</p></Wrap>;
  }
  if (status === "unauthenticated") {
    return (
      <Wrap>
        <div className="card flex flex-col items-center gap-3 p-12 text-center">
          <MessageCircle className="h-12 w-12 text-gray-300 dark:text-stone-600" />
          <p className="font-medium">Ingresá para ver tus mensajes</p>
          <Link href="/ingresar" className="font-medium text-brand-700 dark:text-brand-300">Ingresar →</Link>
        </div>
      </Wrap>
    );
  }

  return (
    <Wrap>
      {loading ? (
        <p className="py-8 text-center text-gray-500 dark:text-stone-400">Cargando…</p>
      ) : convos.length === 0 ? (
        <div className="card flex flex-col items-center gap-3 p-12 text-center">
          <MessageCircle className="h-12 w-12 text-gray-300 dark:text-stone-600" />
          <p className="font-medium">No tenés conversaciones</p>
          <p className="text-sm text-gray-500 dark:text-stone-400">Cuando contactes a un vendedor (o te contacten), va a aparecer acá.</p>
        </div>
      ) : (
        <div className="divide-y divide-line dark:divide-stone-800 overflow-hidden rounded-xl border border-line dark:border-stone-800 bg-surface dark:bg-stone-900">
          {convos.map((c) => {
            const [firstName, ...rest] = c.other.name.split(" ");
            const last = c.lastMessage;
            return (
              <Link
                key={c.id}
                href={`/mensajes/${c.id}`}
                className="flex items-center gap-3 p-3 transition hover:bg-surface-hover dark:hover:bg-stone-800"
              >
                <div className="relative">
                  <Avatar firstName={firstName} lastName={rest.join(" ")} src={c.other.avatarUrl} size={44} />
                  {c.listing.image ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={c.listing.image} alt="" className="absolute -bottom-1 -right-1 h-5 w-5 rounded border border-white object-cover" />
                  ) : null}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <p className="truncate font-medium">{c.other.name}</p>
                    {last && (
                      <span className="shrink-0 text-xs text-gray-400 dark:text-stone-500">
                        {formatRelative(last.createdAt)}
                      </span>
                    )}
                  </div>
                  <p className="truncate text-xs text-gray-500 dark:text-stone-400">{c.listing.title}</p>
                  {last && (
                    <p className="truncate text-sm text-gray-600 dark:text-stone-300">
                      {last.mine ? "Vos: " : ""}
                      {/* Las ofertas van crudas; el texto se enmascara (I4) en el preview. */}
                      {last.kind === "OFFER" ? last.body : hideContactInfo(last.body)}
                    </p>
                  )}
                </div>
                {c.unread > 0 && <Badge color="brand">{c.unread}</Badge>}
              </Link>
            );
          })}
        </div>
      )}
    </Wrap>
  );
}
