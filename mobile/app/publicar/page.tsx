"use client";

import { Suspense, useEffect, useState, type ReactNode } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { ShieldCheck, ShieldAlert } from "lucide-react";
import { useAuth } from "@mobile/context/AuthProvider";
import { ListingForm } from "@/components/listings/ListingForm";
import type { ListingInput } from "@/lib/validations";
import type { UploadedImage } from "@/components/listings/ImageUploader";

type Category = { id: string; name: string };
// Mismo shape que el `initial` de ListingForm (prefill de edición).
type Initial = Partial<ListingInput> & { images?: UploadedImage[] };

function Wrap({ children }: { children: ReactNode }) {
  return <main className="mx-auto max-w-2xl space-y-4 p-4 pb-24">{children}</main>;
}

function Cargando() {
  return (
    <Wrap>
      <p className="py-8 text-center text-gray-500 dark:text-stone-400">Cargando…</p>
    </Wrap>
  );
}

function PublicarInner() {
  const router = useRouter();
  const id = useSearchParams().get("id"); // presente = modo edición
  const { status, session } = useAuth();
  const verified = session?.verification === "VERIFIED";

  const [categories, setCategories] = useState<Category[] | null>(null);
  const [initial, setInitial] = useState<Initial | null>(null);
  const [editError, setEditError] = useState(false);

  // Categorías para el <select> (el endpoint ahora incluye id).
  useEffect(() => {
    if (status !== "authenticated" || !verified) return;
    let active = true;
    fetch("/api/categories")
      .then((r) => (r.ok ? r.json() : { categories: [] }))
      .then((d) => active && setCategories(d.categories ?? []))
      .catch(() => active && setCategories([]));
    return () => {
      active = false;
    };
  }, [status, verified]);

  // Modo edición: traer los datos editables (endpoint owner-gated, dual-auth).
  useEffect(() => {
    if (!id || status !== "authenticated" || !verified) return;
    let active = true;
    fetch(`/api/listings/${id}/edit`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d: Initial | null) => {
        if (!active) return;
        if (d) setInitial(d);
        else setEditError(true);
      })
      .catch(() => active && setEditError(true));
    return () => {
      active = false;
    };
  }, [id, status, verified]);

  if (status === "loading") return <Cargando />;

  if (status === "unauthenticated") {
    return (
      <Wrap>
        <div className="card flex flex-col items-center gap-3 p-12 text-center">
          <ShieldCheck className="h-12 w-12 text-gray-300 dark:text-stone-600" />
          <p className="font-medium">Ingresá para publicar</p>
          <Link href="/ingresar" className="font-medium text-brand-700 dark:text-brand-300">
            Ingresar →
          </Link>
        </div>
      </Wrap>
    );
  }

  // Gate de verificación (igual que la web, que lo hace server-side). El POST/PATCH
  // igual lo re-valida en el server, así que esto es UX, no seguridad.
  if (!verified) {
    return (
      <Wrap>
        <div className="card flex flex-col items-center gap-3 p-10 text-center">
          <ShieldAlert className="h-12 w-12 text-amber-500" />
          <p className="font-medium">Verificá tu identidad para publicar</p>
          <p className="text-sm text-gray-500 dark:text-stone-400">
            Solo las cuentas verificadas pueden publicar en trato. Gestioná tu verificación
            desde tu cuenta.
          </p>
          <Link href="/cuenta" className="font-medium text-brand-700 dark:text-brand-300">
            Ir a mi cuenta →
          </Link>
        </div>
      </Wrap>
    );
  }

  if (editError) {
    return (
      <Wrap>
        <p className="py-8 text-center text-gray-500 dark:text-stone-400">
          No encontramos esta publicación o no es tuya.
        </p>
      </Wrap>
    );
  }

  // Esperamos las categorías siempre; y en edición, también los datos a prefillar.
  if (!categories || (id && !initial)) return <Cargando />;

  return (
    <Wrap>
      <h1 className="text-2xl font-bold">{id ? "Editar publicación" : "Publicar artículo"}</h1>
      <ListingForm
        categories={categories}
        listingId={id ?? undefined}
        initial={initial ?? undefined}
        onDone={(newId) => router.push(`/articulo?id=${newId}`)}
      />
    </Wrap>
  );
}

export default function PublicarPage() {
  return (
    <Suspense fallback={<Cargando />}>
      <PublicarInner />
    </Suspense>
  );
}
