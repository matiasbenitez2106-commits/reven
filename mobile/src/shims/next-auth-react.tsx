"use client";

import type { ReactNode } from "react";
import { useAuth, type SessionUser } from "@mobile/context/AuthProvider";
import { clearToken } from "@mobile/lib/secure-store";
import { setAuthToken } from "@mobile/lib/fetch-shim";

// SHIM 2 — next-auth/react. next.config aliasea "next-auth/react" a este módulo,
// así los componentes reusados (Navbar, NotificationBell, VerificationFlow, etc.)
// que importan useSession()/signOut() funcionan SIN editarlos: la sesión sale del
// AuthProvider (token), no de NextAuth.

type SessionShape = { user: SessionUser } | null;

export function useSession(): {
  data: SessionShape;
  status: "loading" | "authenticated" | "unauthenticated";
  update: () => Promise<void>;
} {
  const { session, status, refresh } = useAuth();
  return { data: session ? { user: session } : null, status, update: refresh };
}

export async function signOut(): Promise<void> {
  // El logout "real" lo expone AuthProvider; este existe para los componentes que
  // importan signOut de next-auth/react. Limpia el token y manda al login.
  await clearToken();
  setAuthToken(null);
  if (typeof window !== "undefined") window.location.href = "/ingresar";
}

export async function signIn(): Promise<void> {
  // La app ingresa por /ingresar (login por token), no por el flujo de NextAuth.
  if (typeof window !== "undefined") window.location.href = "/ingresar";
}

export function SessionProvider({ children }: { children: ReactNode }) {
  // El provider real es AuthProvider (en app/providers.tsx); esto es un passthrough.
  return <>{children}</>;
}
