import { notFound } from "next/navigation";
import { AccountView } from "@/components/account/AccountView";

// Muestrario de "Mi cuenta" (Fase 8) con datos sintéticos: /cuenta real exige
// sesión server-side (login real), así que esta demo pinta el MISMO AccountView
// para review de la piel sin sesión. SOLO desarrollo: 404 en producción.
export const metadata = { robots: { index: false, follow: false } };

export default function DevCuentaPage() {
  if (process.env.NODE_ENV === "production") notFound();

  return (
    <AccountView
      firstName="Matías"
      lastName="Benítez"
      avatarUrl={null}
      verification="VERIFIED"
      plan="PRO_PLUS"
      email="demo@trato.app"
      city="CABA"
      province="Buenos Aires"
      memberSinceYear={2025}
      activeCount={3}
      soldCount={12}
      favCount={8}
    />
  );
}
