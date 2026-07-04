import Link from "next/link";
import type { ComponentProps } from "react";
import { Package, ShieldCheck, MapPin, Mail, Heart, MessageCircle, Pencil, Crown } from "lucide-react";
import { Avatar } from "@/components/ui/Avatar";
import { VerificationBadge } from "@/components/VerificationBadge";
import { ProBadge } from "@/components/ProBadge";
import { DeleteAccountButton } from "@/components/account/DeleteAccountButton";

// Presentación pura de "Mi cuenta" (Fase 8: piel scrapbook). Los datos los
// calcula la página (/cuenta, server + sesión real); este componente solo los
// pinta, así /dev/cuenta puede mostrar la MISMA UI con datos sintéticos sin
// duplicar markup ni tocar lógica de cuenta.
export type AccountViewProps = {
  firstName: string;
  lastName?: string | null;
  avatarUrl?: string | null;
  verification: ComponentProps<typeof VerificationBadge>["status"];
  plan: ComponentProps<typeof ProBadge>["plan"] | null;
  email: string;
  city: string;
  province: string;
  memberSinceYear: number;
  activeCount: number;
  soldCount: number;
  favCount: number;
};

export function AccountView({
  firstName,
  lastName,
  avatarUrl,
  verification,
  plan,
  email,
  city,
  province,
  memberSinceYear,
  activeCount,
  soldCount,
  favCount,
}: AccountViewProps) {
  return (
    <div className="mx-auto max-w-2xl px-4 pb-12">
      <header className="cabecera-publicar">
        <p className="antetitulo">hola, {firstName}</p>
        <h1 className="display">
          mi <em className="acento acento--verde">cuenta</em>
        </h1>
      </header>

      <div className="card p-6">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-4">
            <Avatar firstName={firstName} lastName={lastName ?? undefined} src={avatarUrl} size={56} />
            <div>
              <p className="text-lg font-semibold text-tinta">
                {firstName} {lastName}
              </p>
              <div className="mt-1 flex flex-wrap items-center gap-2">
                <VerificationBadge status={verification} />
                {plan && <ProBadge plan={plan} />}
              </div>
              <p className="mt-1 text-xs text-tinta-3">Miembro desde {memberSinceYear}</p>
            </div>
          </div>
          <Link
            href="/cuenta/editar"
            className="inline-flex items-center gap-1 rounded-pastilla border border-linea px-3 py-1.5 text-sm text-tinta transition hover:border-tinta"
          >
            <Pencil className="h-3.5 w-3.5" /> Editar
          </Link>
        </div>

        <dl className="mt-6 space-y-3 text-sm">
          <div className="flex items-center gap-2 text-tinta-2">
            <Mail className="h-4 w-4 text-tinta-3" /> {email}
          </div>
          <div className="flex items-center gap-2 text-tinta-2">
            <MapPin className="h-4 w-4 text-tinta-3" /> {city}, {province}
          </div>
        </dl>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
        <Link href="/mis-publicaciones" className="card flex items-center gap-3 p-4 transition hover:shadow-tarjeta-hover">
          <Package className="h-5 w-5 text-verde-texto" />
          <div>
            <p className="text-sm font-medium text-tinta">Mis publicaciones</p>
            <p className="text-xs text-tinta-3">
              {activeCount} activas · {soldCount} vendidas
            </p>
          </div>
        </Link>
        <Link href="/favoritos" className="card flex items-center gap-3 p-4 transition hover:shadow-tarjeta-hover">
          <Heart className="h-5 w-5 text-oxido-texto" />
          <div>
            <p className="text-sm font-medium text-tinta">Tu álbum</p>
            <p className="text-xs text-tinta-3">{favCount} guardados</p>
          </div>
        </Link>
        <Link href="/mensajes" className="card flex items-center gap-3 p-4 transition hover:shadow-tarjeta-hover">
          <MessageCircle className="h-5 w-5 text-verde-texto" />
          <span className="text-sm font-medium text-tinta">Mensajes</span>
        </Link>
        <Link href="/verificacion" className="card flex items-center gap-3 p-4 transition hover:shadow-tarjeta-hover">
          <ShieldCheck className="h-5 w-5 text-verde-texto" />
          <span className="text-sm font-medium text-tinta">Verificación de identidad</span>
        </Link>
        <Link href="/suscripcion" className="card flex items-center gap-3 p-4 transition hover:shadow-tarjeta-hover">
          <Crown className="h-5 w-5 text-oxido-texto" />
          <div>
            <p className="text-sm font-medium text-tinta">Suscripción de vendedor</p>
            <p className="text-xs text-tinta-3">
              {plan ? `Plan ${plan === "PRO_PLUS" ? "PRO+" : "PRO"} activo` : "Hacete PRO"}
            </p>
          </div>
        </Link>
      </div>

      {verification !== "VERIFIED" && (
        <div className="mt-4 rounded-m bg-oxido-tinte p-3 text-sm text-oxido-texto">
          Verificá tu identidad para publicar y contactar vendedores.{" "}
          <Link href="/verificacion" className="font-semibold underline">
            Verificar ahora
          </Link>
        </div>
      )}

      <div className="mt-8">
        <DeleteAccountButton />
      </div>
    </div>
  );
}
