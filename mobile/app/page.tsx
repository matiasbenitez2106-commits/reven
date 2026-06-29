"use client";

import Link from "next/link";
import { useAuth } from "@mobile/context/AuthProvider";

// Home PLACEHOLDER del scaffold: prueba la cadena token → fetch-shim → /api/me →
// sesión. Las pantallas reales (búsqueda/detalle/chat/ofertas/cuenta) son Fase 4.
export default function Home() {
  const { session, status, logout } = useAuth();

  return (
    <main className="mx-auto max-w-md p-6">
      <h1 className="text-2xl font-bold text-brand-700 dark:text-brand-300">trato — app (scaffold)</h1>

      {status === "loading" && <p className="mt-4 text-gray-500 dark:text-stone-400">Cargando…</p>}

      {status === "unauthenticated" && (
        <div className="card mt-4 p-4">
          <p className="text-sm">No hay sesión iniciada.</p>
          <Link href="/ingresar" className="mt-2 inline-block font-medium text-brand-700 dark:text-brand-300">
            Ingresar →
          </Link>
        </div>
      )}

      {status === "authenticated" && session && (
        <div className="card mt-4 space-y-1 p-4">
          <p className="font-medium">Sesión activa ✅</p>
          <p className="text-sm text-gray-600 dark:text-stone-300">
            {session.name} · {session.email}
          </p>
          <p className="text-xs text-gray-400 dark:text-stone-500">Verificación: {session.verification}</p>
          <button
            onClick={() => logout()}
            className="mt-3 rounded-lg bg-brand-600 px-4 py-2 text-sm font-medium text-white hover:bg-brand-700"
          >
            Cerrar sesión
          </button>
        </div>
      )}
    </main>
  );
}
