"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Check, RotateCcw } from "lucide-react";

// Cerrar / reabrir un mensaje de soporte en el panel.
export function AdminSupportActions({ id, closed }: { id: string; closed: boolean }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function toggle() {
    setLoading(true);
    try {
      const r = await fetch(`/api/admin/support/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: closed ? "OPEN" : "CLOSED" }),
      });
      if (!r.ok) alert("No se pudo actualizar el mensaje");
      router.refresh();
    } finally {
      setLoading(false);
    }
  }

  return (
    <button
      onClick={toggle}
      disabled={loading}
      className="inline-flex items-center gap-1 rounded-pastilla border border-linea px-2.5 py-1 text-xs font-medium text-tinta-2 transition hover:bg-superficie-2 disabled:opacity-50"
    >
      {closed ? <RotateCcw className="h-3.5 w-3.5" /> : <Check className="h-3.5 w-3.5" />}
      {loading ? "..." : closed ? "Reabrir" : "Marcar resuelto"}
    </button>
  );
}
