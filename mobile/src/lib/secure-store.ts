import { SecureStoragePlugin } from "capacitor-secure-storage-plugin";

// Storage seguro del token: Keychain en iOS (en web-dev cae a localStorage, así se
// puede probar sin device). Clave única para el token de sesión de la app.
const KEY = "trato_auth_token";

export async function saveToken(token: string): Promise<void> {
  await SecureStoragePlugin.set({ key: KEY, value: token });
}

export async function loadToken(): Promise<string | null> {
  try {
    const r = await SecureStoragePlugin.get({ key: KEY });
    return r.value ?? null;
  } catch {
    // No existe o error de lectura → sin sesión.
    return null;
  }
}

export async function clearToken(): Promise<void> {
  try {
    await SecureStoragePlugin.remove({ key: KEY });
  } catch {
    /* noop */
  }
}
