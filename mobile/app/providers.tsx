"use client";

import type { ReactNode } from "react";
import { installFetchShim } from "@mobile/lib/fetch-shim";
import { AuthProvider } from "@mobile/context/AuthProvider";

// Se instala una vez en el cliente, antes de cualquier fetch de los componentes.
installFetchShim();

export function Providers({ children }: { children: ReactNode }) {
  return <AuthProvider>{children}</AuthProvider>;
}
