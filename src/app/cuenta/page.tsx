import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getCurrentDbUser } from "@/lib/auth";
import { activePlan } from "@/lib/subscriptions";
import { AccountView } from "@/components/account/AccountView";

export const metadata = { title: "Mi cuenta" };

export default async function AccountPage() {
  const user = await getCurrentDbUser();
  if (!user) redirect("/ingresar");

  const [activeCount, soldCount, favCount] = await Promise.all([
    prisma.listing.count({ where: { sellerId: user.id, status: "ACTIVE" } }),
    prisma.listing.count({ where: { sellerId: user.id, status: "SOLD" } }),
    prisma.favorite.count({ where: { userId: user.id } }),
  ]);

  const plan = activePlan(user.proPlan, user.proUntil);

  return (
    <AccountView
      firstName={user.firstName}
      lastName={user.lastName}
      avatarUrl={user.avatarUrl}
      verification={user.verification}
      plan={plan}
      email={user.email}
      city={user.city}
      province={user.province}
      memberSinceYear={new Date(user.createdAt).getFullYear()}
      activeCount={activeCount}
      soldCount={soldCount}
      favCount={favCount}
    />
  );
}
