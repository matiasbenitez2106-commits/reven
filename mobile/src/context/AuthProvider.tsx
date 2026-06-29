"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { setAuthToken } from "@mobile/lib/fetch-shim";
import { loadToken, saveToken, clearToken } from "@mobile/lib/secure-store";

// Forma de la sesión en la app (espeja session.user de la web). role/verification
// como string para no acoplar @prisma/client en el bundle móvil.
export type SessionUser = {
  id: string;
  name: string | null;
  email: string | null;
  image: string | null;
  role: string;
  verification: string;
  emailVerified: boolean;
  deletionScheduledFor: string | null;
};

type Status = "loading" | "authenticated" | "unauthenticated";

type AuthCtx = {
  session: SessionUser | null;
  status: Status;
  login: (email: string, password: string) => Promise<{ ok: boolean; error?: string }>;
  logout: () => Promise<void>;
  refresh: () => Promise<void>;
};

const Ctx = createContext<AuthCtx | null>(null);

export function useAuth(): AuthCtx {
  const c = useContext(Ctx);
  if (!c) throw new Error("useAuth() debe usarse dentro de <AuthProvider>");
  return c;
}

// GET /api/me pasa por el fetch-shim (URL absoluta + Bearer). Devuelve la sesión.
async function fetchMe(): Promise<SessionUser | null> {
  const res = await fetch("/api/me");
  if (!res.ok) return null;
  const u = await res.json();
  return {
    id: u.id,
    name: `${u.firstName} ${u.lastName}`.trim() || null,
    email: u.email ?? null,
    image: u.avatarUrl ?? null,
    role: u.role,
    verification: u.verification,
    emailVerified: !!u.emailVerified,
    deletionScheduledFor: u.deletionScheduledFor ?? null,
  };
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<SessionUser | null>(null);
  const [status, setStatus] = useState<Status>("loading");

  // Aplica un token: lo deja disponible para el fetch-shim y resuelve la sesión.
  const applyToken = useCallback(async (token: string | null) => {
    setAuthToken(token);
    if (!token) {
      setSession(null);
      setStatus("unauthenticated");
      return;
    }
    const me = await fetchMe();
    if (me) {
      setSession(me);
      setStatus("authenticated");
    } else {
      // Token inválido/vencido → limpiar.
      setAuthToken(null);
      await clearToken();
      setSession(null);
      setStatus("unauthenticated");
    }
  }, []);

  // Al abrir la app: cargar el token del Keychain y resolver la sesión.
  useEffect(() => {
    loadToken().then(applyToken);
  }, [applyToken]);

  const login = useCallback(
    async (email: string, password: string) => {
      const res = await fetch("/api/auth/token", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      if (!res.ok) {
        const j = await res.json().catch(() => ({}));
        return { ok: false, error: j.error ?? "No se pudo ingresar." };
      }
      const { token } = await res.json();
      await saveToken(token);
      await applyToken(token);
      return { ok: true };
    },
    [applyToken]
  );

  const logout = useCallback(async () => {
    await clearToken();
    await applyToken(null);
  }, [applyToken]);

  const refresh = useCallback(async () => {
    const me = await fetchMe();
    if (me) setSession(me);
  }, []);

  return (
    <Ctx.Provider value={{ session, status, login, logout, refresh }}>{children}</Ctx.Provider>
  );
}
