# NOTAS-REDISENO — scrapbook v3

> Bitácora del rediseño visual (rama `rediseno/scrapbook-v3`). Se actualiza al
> cierre de cada fase. Fuente de verdad del diseño: `../trato-diseno/`.
> Última actualización: 2026-07-02 (Fase 1).

## Estado por fase

| Fase | Estado |
|---|---|
| 0 — Reconocimiento | ✅ Hecha (plan de mapeo aprobado por Matías) |
| 1 — Tokens y fuentes | ✅ Hecha — esperando review |
| 2 — Componentes base | ⏳ |
| 3 — Kit scrapbook (~30 piezas) | ⏳ |
| 4 — Home | ⏳ |
| 5 — Detalle | ⏳ |
| 6 — Perfil, publicar, mensajes, pro | ⏳ |
| 7 — Funcionalidades scrapbook | ⏳ |
| 8 — QA final | ⏳ |

## Decisiones tomadas

- **Modo oscuro:** los valores de `.oscuro` del prototipo se mapean al mecanismo
  que YA tiene la app (`darkMode: "media"` / preferencia del sistema), dentro de
  `@media (prefers-color-scheme: dark)` en `globals.css`. **Sin botón de tema en
  este rediseño** (el del prototipo era chrome del mockup, según su propio código).
- **Tokens por variable CSS:** un solo nombre por color (`bg-papel`, `text-tinta`)
  que cambia solo entre claro/oscuro — no hacen falta variantes `dark:` para los
  tokens nuevos. Los tokens viejos (cream/surface/ink/brand…) siguen vivos hasta
  que las fases 2+ migren los componentes; después se evalúa su baja.
- **Piezas scrapbook:** todo lo que Tailwind no expresa (máscaras SVG data-URI,
  clip-paths largos, pseudo-elementos complejos, nth-child) irá a un CSS global
  (`scrapbook.css`, Fase 3) copiado EXACTO del prototipo. Los data-URIs no se
  re-encodean (se rompen en silencio).
- **Alias prohibidos que NO se portan:** `.halftone` de puntos (en v3 es alias de
  papel cuadriculado — se porta como `.papel-cuadriculado`), `--fuente-mono`
  (los datos duros van en Archivo Narrow), `.etiqueta--corchetes` como alias.
- **Grano de papel global:** copiado exacto (`body::after`, opacity 0.035,
  z-index 999). En la app real los modales usan `z-[1000]`, así que quedan POR
  ENCIMA del grano (correcto). Revisar en QA (Fase 8) si aparece algún elemento
  flotante nuevo entre 999 y 1000.
- **Display = Inter 900** (como el prototipo). `font-display` de Tailwind ya no
  apunta a Bricolage.
- **Precios y beneficios de PRO/boosts (para Fase 6):** SIEMPRE los reales de
  `src/lib/constants.ts` — PRO $1.990/mes (2 destacados incluidos), PRO+ $2.990/mes
  (6 destacados + estadísticas), boosts $490/3d, $990/7d, $2.490/14d. Los del
  prototipo ($4.900/$9.900) son placeholder y NO se usan. Los textos legales
  aprobados no se reescriben: solo cambia la piel visual.

## Pendientes que pidió Matías (para fases futuras)

- **Corazón de favoritos en tarjetas de grilla (Fase 4/7):** contemplar el estado
  sin sesión copiando el comportamiento del detalle (`SaveButton`: sin sesión
  redirige a `/ingresar`) — no inventar uno nuevo.
- **Pasaporte de sellos con estado vacío digno (Fase 6/7):** usuario nuevo =
  sello de verificación estampado + los demás punteados "pendiente" (como el
  sello `--pendiente` del mockup).
- **Sticker de publicación (Fase 7):** NO existe en backend (sin campo en
  `Listing`, sin paso en el form). Se hace SOLO capa visual detrás del flag
  `NEXT_PUBLIC_UI_SCRAPBOOK=1` (flag a crear; agregar a `.env.example` y Vercel).
  Si se quiere persistente: campo nuevo + migración (decisión aparte).

## Deudas / riesgos abiertos

- **⚠️ Bricolage Grotesque — pendiente de decisión de Matías.** La búsqueda
  encontró referencias pero NINGUNA es un uso visual en la app:
  `src/app/layout.tsx` (la carga via next/font — es lo que se daría de baja),
  `src/app/brand/logo/route.tsx` (el generador de imagen del logo, que carga SU
  PROPIA copia por CDN — independiente, ya diferido por Matías),
  `BRAND.md` (doc de marca desactualizado) y `public/brand/trato-logo.svg`
  (asset del logo VIEJO). Mientras tanto Bricolage sigue cargándose (peso
  muerto, sin efecto visual).
- **Sincronización con la app iOS (rama `feature/ios-capacitor`):** varios
  componentes se comparten (ListingCard, ChatThread, BottomNav, Badge, Avatar,
  forms…) y mobile tiene COPIAS manuales de `tailwind.config` y `globals.css`
  que habrá que actualizar en esa rama cuando el rediseño esté aprobado; además
  mobile no carga next/font (resolver la carga de fuentes aparte). Hasta esa
  pasada, la app iOS va a verse con el diseño viejo.
- **Tarjetas oscuras poco contrastadas (transitorio de Fase 1):** el fondo
  oscuro nuevo (`--papel` #191813) es más cálido y claro que el anterior
  (stone-950); las cards viejas (stone-900) contrastan menos hasta que la
  Fase 2 las migre a `--superficie`. Se resuelve solo al avanzar.
- **`color-mix()` (Fase 2/3):** varias piezas del prototipo lo usan; verificar
  soporte en el WebView de iOS objetivo cuando se sincronice mobile.
- **SVGs con `<defs id>` fijos** (sellos, matasellos, moño vichy): al
  componentizar en React generar ids únicos (`useId`) o colisionan.
- **`brand/logo/route.tsx`** sigue generando la imagen del logo viejo
  (Bricolage + check salvia): actualizar a futuro (ya estaba diferido).

## Archivos tocados por fase

### Fase 1 (tokens y fuentes)
- `src/app/globals.css` — tokens claro/oscuro copiados 1:1 de
  `trato-diseno/css/tokens.css`, body a `bg-papel text-tinta`, grano de papel
  global (`body::after`).
- `tailwind.config.ts` — colores/radios/sombras/tracking del rediseño (aditivo,
  referenciando las variables), `font-serif` (Instrument), `font-etiqueta`
  (Archivo Narrow), `font-display` → Inter.
- `src/app/layout.tsx` — carga de Instrument Serif (400, normal+italic) y
  Archivo Narrow vía `next/font/google`. Bricolage sigue cargada (ver deudas).
- `NOTAS-REDISENO.md` — este archivo.
