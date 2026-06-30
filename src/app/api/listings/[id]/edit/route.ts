import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAuthedUser } from "@/lib/auth-token";

type Params = { params: { id: string } };

// Datos EDITABLES de una publicación, para prefill del form de edición. Solo el DUEÑO.
// Auth dual (cookie web o bearer app). NO es público: a diferencia del GET de detalle,
// expone province/latitude/longitude/publicId de las imágenes (que el detalle oculta a
// propósito). Espeja el `initial` que arma la página web articulos/[id]/editar.
export async function GET(req: Request, { params }: Params) {
  const user = await getAuthedUser(req);
  if (!user) return NextResponse.json({ error: "No autenticado" }, { status: 401 });

  const listing = await prisma.listing.findUnique({
    where: { id: params.id },
    include: { images: { orderBy: { position: "asc" } } },
  });
  if (!listing || listing.status === "DELETED") {
    return NextResponse.json({ error: "Publicación no encontrada" }, { status: 404 });
  }
  if (listing.sellerId !== user.id) {
    return NextResponse.json({ error: "No autorizado" }, { status: 403 });
  }

  return NextResponse.json({
    title: listing.title,
    description: listing.description,
    price: Number(listing.price),
    categoryId: listing.categoryId,
    condition: listing.condition,
    province: listing.province,
    city: listing.city,
    neighborhood: listing.neighborhood ?? "",
    latitude: listing.latitude,
    longitude: listing.longitude,
    images: listing.images.map((i) => ({ url: i.url, publicId: i.publicId })),
  });
}
