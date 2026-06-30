// Mapa CENTRALIZADO de rutas: traduce las rutas de la WEB (que usan los componentes
// reusados, p.ej. <Link href="/articulos/abc">) a las rutas QUERY-PARAM de la app
// (output:"export" no soporta /articulos/[id] en runtime).
//
// Extender ACÁ:
//  - Tanda B sumará /publicar, /mis-publicaciones (rutas estáticas, sin regla salvo
//    que tengan id).
//  - Sirve también para los DEEP-LINKS de push (mapear la URL entrante → ruta app).

type Rule = { test: RegExp; to: (id: string) => string };

// Cada regla matchea una ruta dinámica de la web y devuelve la equivalente de la app.
// El orden importa: las rutas anidadas (.../editar) van ANTES que la genérica de
// /articulos/[id], aunque la regex de esta última (con $) tampoco matchearía /editar.
const RULES: Rule[] = [
  { test: /^\/articulos\/([^/?#]+)\/editar\/?$/, to: (id) => `/publicar?id=${encodeURIComponent(id)}` },
  { test: /^\/articulos\/([^/?#]+)\/destacar\/?$/, to: (id) => `/destacar?id=${encodeURIComponent(id)}` },
  { test: /^\/articulos\/([^/?#]+)\/?$/, to: (id) => `/articulo?id=${encodeURIComponent(id)}` },
  { test: /^\/mensajes\/([^/?#]+)\/?$/, to: (id) => `/chat?id=${encodeURIComponent(id)}` },
  { test: /^\/usuarios\/([^/?#]+)\/?$/, to: (id) => `/perfil?id=${encodeURIComponent(id)}` },
];

/** Traduce un href de la web a la ruta de la app. Las rutas estáticas pasan igual. */
export function toAppHref(href: string): string {
  for (const r of RULES) {
    const m = r.test.exec(href);
    if (m) return r.to(m[1]);
  }
  return href; // /, /buscar, /ofertas, /cuenta, /publicar, /mensajes... pasan sin cambio
}
