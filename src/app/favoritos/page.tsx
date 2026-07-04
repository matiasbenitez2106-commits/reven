import Link from "next/link";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { ListingCard } from "@/components/listings/ListingCard";
import { Nota, Estrella } from "@/components/scrapbook";
import { getSellerRatings } from "@/lib/listings";

export const metadata = { title: "Tu álbum" };

export default async function FavoritesPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/ingresar");

  const favs = await prisma.favorite.findMany({
    where: { userId: user.id },
    include: {
      listing: {
        include: {
          images: { orderBy: { position: "asc" }, take: 1 },
          seller: {
            select: { verification: true, firstName: true, lastName: true, avatarUrl: true },
          },
        },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  const now = new Date();
  const visible = favs.filter((f) => f.listing.status !== "DELETED");
  const ratings = await getSellerRatings(visible.map((f) => f.listing.sellerId));
  const items = visible.map((f) => {
    const sr = ratings.get(f.listing.sellerId);
    return {
      id: f.listing.id,
      title: f.listing.title,
      price: Number(f.listing.price),
      image: f.listing.images[0]?.url ?? null,
      city: f.listing.city,
      neighborhood: f.listing.neighborhood,
      condition: f.listing.condition,
      sellerVerified: f.listing.seller.verification === "VERIFIED",
      sellerFirstName: f.listing.seller.firstName,
      sellerLastName: f.listing.seller.lastName,
      sellerAvatar: f.listing.seller.avatarUrl,
      sellerRating: sr?.rating ?? null,
      sellerReviewCount: sr?.count ?? 0,
      distanceKm: null,
      featured: f.listing.featuredUntil ? new Date(f.listing.featuredUntil) > now : false,
      favorited: true, // en el álbum todo está pegado
    };
  });

  return (
    <div className="mx-auto max-w-6xl px-4 pb-12">
      <header className="cabecera-publicar">
        <p className="antetitulo">lo que te gustó — {String(items.length).padStart(2, "0")}</p>
        <h1 className="display">
          tu <em className="acento acento--oxido">álbum</em>
          <Estrella variante="garabato" chica className="ml-3 inline-block align-middle" />
        </h1>
      </header>

      {items.length === 0 ? (
        <div className="flex flex-col items-start gap-5 sm:flex-row sm:items-center">
          <Nota className="max-w-[17rem]" rot="-1.5deg">
            <p className="etiqueta mb-1" style={{ color: "var(--tinta-nota)" }}>
              página en blanco
            </p>
            <p className="font-semibold leading-snug">
              tu álbum está esperando su primera foto: tocá el corazón en una publicación y se pega
              acá.
            </p>
          </Nota>
          <Link
            href="/buscar"
            className="rounded-pastilla bg-verde px-6 py-3 text-sm font-semibold text-white transition hover:bg-verde-profundo active:scale-[0.97]"
          >
            Explorar publicaciones
          </Link>
        </div>
      ) : (
        <div className="grilla-productos grid grid-cols-2 gap-4 pt-2 sm:grid-cols-3 lg:grid-cols-4">
          {items.map((item) => (
            <ListingCard key={item.id} item={item} />
          ))}
        </div>
      )}
    </div>
  );
}
