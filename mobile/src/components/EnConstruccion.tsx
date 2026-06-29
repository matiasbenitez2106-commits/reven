"use client";

import Link from "next/link";

// Placeholder de pantallas todavía no implementadas (se reemplazan por tanda). Evita
// links muertos mientras la app se arma de a poco.
export function EnConstruccion({ titulo }: { titulo: string }) {
  return (
    <main className="mx-auto max-w-md p-6 pb-24">
      <h1 className="text-xl font-bold">{titulo}</h1>
      <div className="card mt-4 p-6 text-center text-gray-500 dark:text-stone-400">
        <p>🚧 En construcción</p>
        <p className="mt-1 text-sm">Esta pantalla llega en una próxima tanda.</p>
        <Link href="/" className="mt-3 inline-block font-medium text-brand-700 dark:text-brand-300">
          Volver al inicio
        </Link>
      </div>
    </main>
  );
}
