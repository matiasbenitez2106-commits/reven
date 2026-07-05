import Link from "next/link";
import { ForgotForm } from "@/components/auth/ForgotForm";

export const metadata = { title: "Recuperar contraseña" };

export default function ForgotPage() {
  return (
    <div className="mx-auto max-w-md px-4 py-12">
      <h1 className="titulo">Recuperar contraseña</h1>
      <p className="mt-1 text-sm text-tinta-2">
        Ingresá tu email y te mandamos un link para crear una nueva contraseña.
      </p>
      <div className="card mt-6 p-6">
        <ForgotForm />
      </div>
      <p className="mt-4 text-center text-sm">
        <Link href="/ingresar" className="text-verde-texto hover:underline">
          Volver a ingresar
        </Link>
      </p>
    </div>
  );
}
