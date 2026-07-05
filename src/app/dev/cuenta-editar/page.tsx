import { notFound } from "next/navigation";
import Link from "next/link";
import { EditProfileForm } from "@/components/account/EditProfileForm";
import { ChangePasswordForm } from "@/components/account/ChangePasswordForm";

// Muestrario de "Editar perfil" (Tanda 3) con datos sintéticos: /cuenta/editar
// real exige sesión. Misma piel, mismos componentes reales. SOLO dev.
export const metadata = { robots: { index: false, follow: false } };

export default function DevCuentaEditarPage() {
  if (process.env.NODE_ENV === "production") notFound();

  return (
    <div className="mx-auto max-w-xl space-y-6 px-4 py-8">
      <div>
        <Link href="/cuenta" className="text-sm text-tinta-2 transition hover:text-verde-texto">
          ← Mi cuenta
        </Link>
        <h1 className="titulo mt-1">Editar perfil</h1>
      </div>

      <EditProfileForm
        initial={{
          firstName: "Matías",
          lastName: "Benítez",
          province: "Buenos Aires",
          city: "CABA",
          avatarUrl: null,
        }}
      />
      <ChangePasswordForm />
    </div>
  );
}
