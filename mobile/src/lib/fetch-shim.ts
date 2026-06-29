import { API_BASE } from "./api-base";

// SHIM 1 — fetch. Reescribe las llamadas relativas "/api/..." de los componentes
// reusados → "https://www.apptrato.com/api/..." y les agrega el Bearer del token.
// Así NO hay que tocar ningún fetch existente. Solo afecta paths "/api/" (string).

let installed = false;
let currentToken: string | null = null;

/** El AuthProvider setea el token acá para que el shim lo lea en cada request. */
export function setAuthToken(token: string | null): void {
  currentToken = token;
}

/** Instala el shim una sola vez en el cliente (no-op en SSR/prerender). */
export function installFetchShim(): void {
  if (installed || typeof window === "undefined") return;
  installed = true;
  const orig = window.fetch.bind(window);
  window.fetch = ((input, init) => {
    if (typeof input === "string" && input.startsWith("/api/")) {
      const headers = new Headers(init?.headers);
      if (currentToken) headers.set("Authorization", `Bearer ${currentToken}`);
      return orig(API_BASE + input, { ...init, headers });
    }
    return orig(input, init);
  }) as typeof fetch;
}
