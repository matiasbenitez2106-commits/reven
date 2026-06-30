import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// Categorías para los filtros/búsqueda y para el alta de publicaciones (público).
// Incluye `id` (lo necesita el form de publicar para mandar categoryId); `slug` lo
// usa el filtro de búsqueda. Sumar `id` es aditivo: quien solo lee slug/name lo ignora.
export async function GET() {
  const categories = await prisma.category.findMany({
    orderBy: { order: "asc" },
    select: { id: true, slug: true, name: true },
  });
  return NextResponse.json({ categories });
}
