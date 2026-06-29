"use client";

import { useRouter } from "next/navigation";
import type { AnchorHTMLAttributes, MouseEvent, ReactNode } from "react";
import { toAppHref } from "@mobile/lib/routes";

// SHIM 4 — next/link. next.config aliasea "next/link" a este componente, así los
// componentes reusados (<Link href="/articulos/...">) navegan client-side y las
// rutas dinámicas de la web se reescriben a las query-param de la app (toAppHref).

type Href = string | { pathname?: string; query?: Record<string, string> };

type LinkProps = {
  href: Href;
  children: ReactNode;
  replace?: boolean;
  // Props de next/link que en export no aplican; se aceptan y se ignoran.
  prefetch?: boolean;
  scroll?: boolean;
} & Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "href">;

function hrefToString(href: Href): string {
  if (typeof href === "string") return href;
  const base = href.pathname ?? "/";
  if (!href.query) return base;
  const qs = new URLSearchParams(href.query).toString();
  return qs ? `${base}?${qs}` : base;
}

export default function Link({
  href,
  children,
  replace,
  prefetch: _prefetch,
  scroll: _scroll,
  onClick,
  ...rest
}: LinkProps) {
  const router = useRouter();
  const to = toAppHref(hrefToString(href));

  return (
    <a
      href={to}
      onClick={(e: MouseEvent<HTMLAnchorElement>) => {
        onClick?.(e);
        // Respetar modificadores / click no-primario (abrir en otra pestaña, etc.).
        if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
        e.preventDefault();
        if (replace) router.replace(to);
        else router.push(to);
      }}
      {...rest}
    >
      {children}
    </a>
  );
}
