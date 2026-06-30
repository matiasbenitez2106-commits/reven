"use client";

import { useCallback, useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import { Tag, LogOut, ShieldCheck, Package } from "lucide-react";
import type { VerificationStatus } from "@prisma/client";
import { useAuth } from "@mobile/context/AuthProvider";
import { Avatar } from "@/components/ui/Avatar";
import { VerificationBadge } from "@/components/VerificationBadge";
import { EditProfileForm } from "@/components/account/EditProfileForm";
import { ChangePasswordForm } from "@/components/account/ChangePasswordForm";

type Me = {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  verification: VerificationStatus;
  city: string;
  province: string;
  avatarUrl: string | null;
};

function Wrap({ children }: { children: ReactNode }) {
  return (
    <main className="mx-auto max-w-2xl space-y-4 p-4 pb-24">
      <h1 className="text-2xl font-bold">Mi cuenta</h1>
      {children}
    </main>
  );
}

export default function CuentaPage() {
  const { status, logout } = useAuth();
  const [me, setMe] = useState<Me | null>(null);
  const [loading, setLoading] = useState(true);

  const load = useCallback(() => {
    fetch("/api/me")
      .then((r) => (r.ok ? r.json() : null))
      .then((d: Me | null) => {
        if (d) setMe(d);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (status === "authenticated") load();
  }, [status, load]);

  if (status === "loading") {
    return <Wrap><p className="py-8 text-center text-gray-500 dark:text-stone-400">Cargando…</p></Wrap>;
  }
  if (status === "unauthenticated") {
    return (
      <Wrap>
        <div className="card flex flex-col items-center gap-3 p-12 text-center">
          <ShieldCheck className="h-12 w-12 text-gray-300 dark:text-stone-600" />
          <p className="font-medium">Ingresá a tu cuenta</p>
          <Link href="/ingresar" className="font-medium text-brand-700 dark:text-brand-300">Ingresar →</Link>
        </div>
      </Wrap>
    );
  }
  if (loading || !me) {
    return <Wrap><p className="py-8 text-center text-gray-500 dark:text-stone-400">Cargando…</p></Wrap>;
  }

  return (
    <Wrap>
      {/* Resumen */}
      <div className="card flex items-center gap-3 p-4">
        <Avatar firstName={me.firstName} lastName={me.lastName} src={me.avatarUrl} size={56} />
        <div className="min-w-0">
          <p className="font-medium">
            {me.firstName} {me.lastName}
          </p>
          <p className="truncate text-sm text-gray-500 dark:text-stone-400">{me.email}</p>
          <div className="mt-0.5">
            <VerificationBadge status={me.verification} />
          </div>
        </div>
      </div>

      {/* Mis publicaciones (entry point del flujo vendedor) */}
      <Link
        href="/mis-publicaciones"
        className="card flex items-center justify-between p-4 transition hover:bg-surface-hover dark:hover:bg-stone-800"
      >
        <span className="flex items-center gap-2 font-medium">
          <Package className="h-4 w-4 text-brand-600 dark:text-brand-300" /> Mis publicaciones
        </span>
        <span className="text-gray-400 dark:text-stone-500">→</span>
      </Link>

      {/* Ofertas recibidas (entry point que faltaba) */}
      <Link
        href="/ofertas"
        className="card flex items-center justify-between p-4 transition hover:bg-surface-hover dark:hover:bg-stone-800"
      >
        <span className="flex items-center gap-2 font-medium">
          <Tag className="h-4 w-4 text-brand-600 dark:text-brand-300" /> Ofertas recibidas
        </span>
        <span className="text-gray-400 dark:text-stone-500">→</span>
      </Link>

      {/* Editar perfil — onDone re-fetchea /api/me (sin onDone haría router.refresh, idéntico a la web). */}
      <EditProfileForm
        initial={{
          firstName: me.firstName,
          lastName: me.lastName,
          province: me.province,
          city: me.city,
          avatarUrl: me.avatarUrl,
        }}
        onDone={load}
      />

      {/* Cambiar contraseña — reusado TAL CUAL (no refresca; muestra el OK inline). */}
      <ChangePasswordForm />

      <button
        onClick={() => logout()}
        className="flex w-full items-center justify-center gap-2 rounded-lg border border-line dark:border-stone-700 bg-surface dark:bg-stone-900 px-4 py-3 text-sm font-medium text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40"
      >
        <LogOut className="h-4 w-4" /> Cerrar sesión
      </button>
    </Wrap>
  );
}
