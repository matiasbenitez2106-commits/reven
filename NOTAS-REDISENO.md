# NOTAS-REDISENO — scrapbook v3

> Bitácora del rediseño visual (rama `rediseno/scrapbook-v3`). Se actualiza al
> cierre de cada fase. Fuente de verdad del diseño: `../trato-diseno/`.
> Última actualización: 2026-07-04 (Fase 8).

## Estado por fase

| Fase | Estado |
|---|---|
| 0 — Reconocimiento | ✅ Hecha (plan de mapeo aprobado por Matías) |
| 1 — Tokens y fuentes | ✅ Aprobada (+ baja de Bricolage confirmada con captura) |
| 2 — Componentes base | ✅ Aprobada (verificación claro/mobile saldada con capturas) |
| 3 — Kit scrapbook (~30 piezas) | ✅ Aprobada |
| 4 — Home | ✅ Aprobada (tarjeta-invitación = patrón permanente) |
| 5 — Detalle | ✅ Aprobada |
| 6a — Perfil + publicar | ✅ Aprobada |
| 6b — Mensajes + pro | ✅ Aprobada (+ fix oferta vencida, commit propio) |
| 7 — Funcionalidades scrapbook (tu álbum) | ✅ Aprobada |
| 8 — QA final | ✅ Hecha — esperando review |

## Terminando el diseño — tandas post-Fase 8

El core (fases 0–8) quedó aprobado. Matías pidió seguir migrando las pantallas
que quedaron con piel vieja (nunca estuvieron en el plan de 8 fases) antes de
publicar. Orden acordado: **1)** alta/login · **2)** verificación de identidad
(solo piel, sin tocar lógica DNI/selfie) · **3)** secundarias (ofertas,
mis-publicaciones, editar/destacar, editar perfil) · **4)** info (contacto,
seguridad). Diferido: admin, legales, iOS, logo viejo, baja de clases viejas.

- **Tanda 1 — Alta y login: HECHA.** `ingresar`, `registrarse`, `recuperar`,
  `restablecer`, `verificar-email` + `RegisterForm`/`ForgotForm`/`ResetForm`
  migrados (título `.titulo` editorial, grises → `text-tinta-2/3`, links →
  `text-verde-texto`, botones → `bg-verde`/`rounded-pastilla`, checkbox →
  `accent-verde`). El rojo de error se mantiene (semántico). `LoginForm` ya
  estaba limpio. Lógica de login/NextAuth/tokens INTACTA. tsc + 90 tests +
  capturas claro/oscuro de las 5.
- **Tanda 2 — Verificación de identidad: HECHA.** `verificacion/page` +
  `VerificationFlow` (stepper, dropzones de DNI, captura de selfie, thumbnails,
  cajas de aviso) a tokens: info → `verde-tinte`, pending/aviso de cámara →
  `óxido`, dropzone `border-linea`/`bg-superficie-2`. **La lógica de captura,
  scanner PDF417, face-api, consentimiento y envío NO se tocó** (solo clases).
  El rojo de "rechazada" se mantiene. Nuevo `/dev/verificacion` (guard
  NODE_ENV) para review sin login. tsc + 90 tests + capturas claro/oscuro.
- **Tanda 3 — Secundarias: HECHA.** `ofertas`, `mis-publicaciones`,
  `articulos/[id]/destacar`, `cuenta/editar` + `EditProfileForm` /
  `ChangePasswordForm` a tokens (títulos `.titulo`, grises → tinta, botones →
  verde/pastilla, avisos amarillos → óxido, éxitos → verde-tinte). Decisión de
  color: **el ámbar se mantiene** (dorado = destacado/estrellas de reputación,
  semántico y ya consistente en la app); rojo = error. `articulos/[id]/editar`
  ya estaba migrada (usa `cabecera-publicar` + ListingForm). Nuevo
  `/dev/cuenta-editar`. Lógica (ofertas en el chat, pagos/boosts, upload de
  avatar, cambio de contraseña) INTACTA. tsc + 90 tests + captura de los forms.
- **Tanda 4 — Info: HECHA.** `contacto` y `seguridad` a tokens (título
  `.titulo` con ícono verde, grises → tinta, tarjetas de consejos con
  `border-linea` + badge `verde-tinte`, éxito → verde-tinte, botones →
  verde/pastilla). El envío del form de contacto y `SAFETY_TIPS` sin tocar.
  **Con esto, TODO lo que ve un usuario normal quedó migrado a la piel v3.**
  tsc + 90 tests + capturas claro/oscuro. Queda diferido solo lo interno/legal
  (admin, LegalDoc/términos/privacidad), iOS y logo viejo.
- **Tanda 5 — Acciones/modales + a11y del detalle: HECHA** (la pasada de QA
  final destapó restos de piel vieja en UI interactiva). Migrados a tokens:
  modales de oferta / contraoferta / denuncia / reseña / marcar-vendido, dropdown
  de notificaciones (navbar; badge de no-leídos a óxido), paginación de buscar,
  mapa de zona, pantalla de baja, `Stars` y `TrustMeta`. **Cerró 2 defectos de
  accesibilidad del detalle:** `Stars` con `role="img"` (aria-prohibited-attr) y
  el "Miembro desde…" que no llegaba a AA en oscuro (`TrustMeta` → tinta-2).
  Lighthouse: **a11y 100 en home, buscar y detalle.** El rojo (error/denuncia) y
  el ámbar (destacado/estrellas de reputación) se mantienen (semánticos). Lógica
  (ofertas, denuncias, reseñas, pagos, baja, notificaciones) INTACTA. **Grep de
  clases viejas = 0 en toda la superficie de usuario** (solo quedan, diferidos,
  admin + LegalDoc + logo viejo).
- **Tanda 6 — Legales + logo + admin (los diferidos): HECHA** (Matías pidió
  cerrar todo). **6a:** LegalDoc (términos/privacidad) + `Logo.tsx` (el
  componente vivo, ya nuevo, pasó `text-ink` → `text-tinta`). **6b — admin:** los
  8 componentes de acción migrados a mano con cuidado (borrado definitivo,
  suspensión, dossier de DNI — SOLO clases; lógica y salvaguardas intactas) y las
  10 páginas/dashboards vía un pase de reemplazo de tokens acotado a NEUTROS
  (superficie/tinta/línea/verde) + limpieza, revisado por `git diff`. Se mantuvo
  lo semántico: rojo (peligro), ámbar (estado), índigo (PRO), naranja (estado de
  cuenta). El admin es login-gated → verificado por CÓDIGO (tsc + grep 0 neutros
  + review de diff), no por captura. **Grep de clases neutras viejas = 0 en TODA
  la app.** **6c — logo viejo cerrado:** borrados los 2 SVGs muertos
  (`public/brand/trato-logo*.svg`, sin referencias) y el generador `/brand/logo`
  pasó de **Bricolage → Arimo** (métricamente compatible con la Helvetica Neue del
  logo vivo). **La marca ya NO usa Bricolage en ningún lado** (verificado: 0 en
  código; el generador renderiza OK, 200 image/png). **Único diferido que resta:
  el sync con la app iOS** (proyecto propio).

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

## Fase 2 — decisiones y aproximaciones (donde el prototipo no mapea 1:1)

- **Button `danger`:** el prototipo no tiene botón de peligro (y el óxido "nunca
  es acción"). Se mantiene ROJO (semántica de borrar/peligro) con la forma nueva
  (pastilla). Mejor aproximación; revisar en QA si molesta.
- **Badge:** misma API de colores; `green`/`brand` → verde-tinte, `yellow` →
  óxido-tinte (cálido, para RESERVADO/PAUSADO), `red`/`blue` quedan semánticos
  (errores/info) con sus tintes de Tailwind.
- **`.grilla-productos`:** la clase global aporta SOLO las rotaciones nth-child
  + enderezado al hover (con `prefers-reduced-motion` respetado); el layout de
  columnas sigue siendo el de cada página (la grilla completa del prototipo se
  adopta en Fase 4). Ojo paginación: el patrón depende del orden del DOM.
- **Sticker "Destacado"** (solo vistas del dueño): no existe en el prototipo →
  se hizo en papel kraft (tokens kraft), rotado, estilo etiqueta.
- **Errores de formulario:** pasan de rojo a `óxido-texto` (como el prototipo,
  `.campo-error`). El rojo queda solo para acciones destructivas.

## Qué queda MEZCLADO después de Fase 2 (componentes nuevos sobre páginas viejas)

- **Páginas enteras sin migrar** (usan los componentes nuevos donde los importan,
  pero su markup propio sigue viejo): home (hero/CTA/chips de categoría con
  clases propias — Fase 4), detalle (Fase 5), perfil/publicar/mensajes/pro/
  verificación (Fase 6), cuenta, ofertas, mis-publicaciones, admin.
- Botones/links escritos a mano en páginas (no usan `<Button>`): siguen con
  el estilo viejo hasta que su página se migre (ej. hero de home, cards de
  ofertas, navbar ya migrada).
- Tarjetas de oferta del chat y de /ofertas: piel vieja hasta Fase 6 (las
  burbujas del chat SÍ están migradas).
- El emoji 🇦🇷 en footer/hero: el prototipo prohíbe emojis en UI; es copy
  existente → se decide en la fase de cada página (no lo toca Fase 2).
- Clases viejas (`bg-cream`, `bg-surface*`, `dark:stone-*`) siguen vivas en
  todas las páginas sin migrar — se dan de baja al final (Fase 8).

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

- **✅ Bricolage Grotesque — dada de baja (Fase 1, reconfirmado en Fase 8).**
  `layout.tsx` NO la carga por `next/font` (solo Inter + Instrument + Archivo
  Narrow) → la app ya no descarga su woff2 (~13 KB/página). Referencias que
  quedan son del **logo viejo** (pista aparte, diferida): `brand/logo/route.tsx`
  (baja su propia copia por CDN solo al entrar a `/brand/logo`) y
  `public/brand/trato-logo.svg` (asset del logo viejo). `BRAND.md` es doc
  desactualizado. Nada de esto se carga en las páginas normales.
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

### Fase 8 (QA final) — decisiones y hallazgos
- **Emoji 🇦🇷 del footer → fuera** (regla del prototipo: nada de emojis en UI).
  Reemplazado por una banderita SVG chiquita, rotada, estilo sticker
  (`aria-hidden`; el texto "Hecho en Argentina" ya lo dice). `Footer.tsx`.
- **Bricolage: ya estaba dada de baja (Fase 1).** Búsqueda confirmada: NINGÚN
  componente la carga por `next/font` (`layout.tsx` solo importa Inter +
  Instrument + Archivo Narrow). El woff2 latino que bajaba (~13 KB/página) ya
  no se descarga. Las únicas referencias que quedan son del **logo viejo**
  (otra pista, diferida): `brand/logo/route.tsx` (baja su propia copia por CDN
  solo si entrás a `/brand/logo`) y `public/brand/trato-logo.svg` (asset del
  logo viejo). No se tocan acá.
- **/cuenta migrada (solo visual):** el markup se extrajo a
  `components/account/AccountView.tsx` (presentación pura, piel scrapbook:
  header editorial, tokens, tarjetas con hover de sombra). `/cuenta` quedó como
  orquestador (sesión + queries reales → AccountView); la lógica de cuenta,
  login y `DeleteAccountButton` NO se tocaron. Nuevo `/dev/cuenta` (guard
  NODE_ENV + noindex) pinta el MISMO AccountView con datos sintéticos para
  review sin login. El link a favoritos ahora dice "Tu álbum" (consistente).
- **Contraste iniciales del Avatar (deuda de Fase 5/6a): SALDADA.** El fallback
  pasó de `brand-100/brand-700` (piel vieja) a tokens `bg-verde-tinte` +
  `text-verde-texto` + `font-bold`. Contraste real medido: **5.8:1 claro /
  6.93:1 oscuro** (AA pide 4.5). `Avatar.tsx` (compartido con iOS).
- **z-index de la tostada:** subida a 1000 (override en `globals.css`) para
  quedar por encima del grano de papel (`body::after`, z-999).
- **Accesibilidad (Lighthouse) — 3 hallazgos, todos arreglados → a11y 100/100
  en home y buscar:**
  1. *color-contrast* (oscuro): los números de los chips de categoría en
     `text-tinta-3` a 12px daban 4.05:1 (el token es "nunca texto chico"). Fix:
     `dark:text-tinta-2` en los numerados y `opacity-75` (era 60) en el "00"
     del chip activo. Claro se dejó como estaba (ya pasaba).
  2. *label-content-name-mismatch*: la tarjeta-invitación tenía un `aria-label`
     que no incluía su texto visible → se quitó (el nombre sale del texto).
  3. *select-name* (buscar): los 3 `<select>` de `SearchFilters` tenían
     `<label>` sin asociar → `htmlFor`/`id` en cada par.
- **Lighthouse (contra DEV server; prod no compila local por Node 24 +
  @vercel/og):** home a11y 100 · best-practices 96 · seo 100; buscar a11y 100 ·
  bp 96 · seo 100. Performance de dev (78/60) NO representa prod (sin minificar).
  El BP 96 es pre-existente (el manifest PWA busca `icons/192` en dev) — no lo
  introdujo el rediseño.
- **Cabos sueltos de piel DENTRO de pantallas migradas: CERRADOS** (post-review
  de Matías). Eran restos de piel vieja en superficies ya rediseñadas:
  `EmailVerifyBanner` (amarillo → óxido; aparece arriba de todas las pantallas),
  el modal de baja de `DeleteAccountButton` (gris/stone → superficie/tinta, SIN
  tocar la lógica de baja; el rojo de peligro se mantiene), y restos de color en
  `ChatThread` (horarios, cajita de "entrega segura", link, borde del campo de
  escribir). Verificado: grep limpio + tsc + 90 tests + capturas claro/oscuro.
  (Gallery y BoostPlans se auditaron: ya estaban 100% migrados, falsa alarma.)
- **Baja de clases/colores viejos (en el RESTO de la app): NO es seguro todavía.** `bg-cream`,
  `bg-surface*`, `dark:*stone*`, `text-ink`, `border-line` siguen en **282 usos
  / 61 archivos** (páginas fuera del rediseño: admin, ofertas, mis-publicaciones,
  verificación, auth, legal). Borrar los tokens rompería esas pantallas. Queda
  como migración aparte (cuando esas páginas entren al rediseño).
- **Sync con la app iOS: diferido a proyecto propio** (decisión de Matías). Los
  componentes compartidos que cambiaron en el rediseño (incluidos `SaveButton`
  con portal y `Avatar` con tokens) hay que replicarlos en `mobile/` cuando se
  encare esa pasada. Ver deuda abajo.
- Evidencia: navegador headless (Puppeteer, carpeta descartable, NO en
  `package.json`) — `/dev/cuenta` y footer en claro/oscuro 1280/375; Lighthouse
  por API programática con el Chrome de Puppeteer.

### Fase 7 (tu álbum — favoritos) — decisiones
- **Corazón real en las grillas:** el `SaveButton` real (variante `icon`) va en
  el marco de la foto de `ListingCard`, usando la API de favoritos existente
  (`POST /api/favorites`). Cada grilla logueada trae el estado real por tarjeta
  con UNA query (`favIds`): home, buscar, usuarios/[id], favoritos. Sin sesión:
  el MISMO comportamiento del detalle → redirige a `/ingresar` (no se inventó
  otro flujo). El badge "Destacado" se corrió a `left-2` (el corazón ocupa la
  esquina superior derecha).
- **Un click = UN request.** Guard anti-reentradas con `useRef` (`inFlight`),
  NO con estado de React: dos clicks en el mismo tick verían `loading=false` por
  el batching; el ref corta sincrónicamente. Verificado headless: 1 click → 1
  request; 3 clicks sincrónicos → 1 request.
- **Guardar = pegar sticker + tostada.** El corazón se vuelve sticker de vinilo
  óxido rotado con anillo de cartulina (`@keyframes pegar-sticker`, 320ms) y
  avisa con la tostada-papelito "pegado en tu álbum" (quitar = "sacado de tu
  álbum"). La app NO tenía sistema de toasts → se usó `.tostada` del kit (no se
  agregó ninguna librería). `aria-pressed` + labels "Guardar en tu álbum" /
  "Sacar del álbum".
- **Fix tostada por PORTAL (`createPortal` al `<body>`):** las tarjetas de
  `.grilla-productos` tienen `transform` (rotaciones scrapbook) y un ancestro
  con transform atrapa a los hijos `position:fixed` → la tostada aparecía pegada
  a la tarjeta (tapando el título). El portal la saca del árbol transformado y
  la deja flotar fija abajo-centro del viewport, como manda el kit. Aditivo, sin
  cambiar props ni lógica. ⚠️ `SaveButton` se comparte con iOS: sincronizar.
- **`prefers-reduced-motion`:** la animación se anula (`animation:none` en el
  guard de `globals.css`) pero el estado cambia igual (sticker óxido rotado,
  `aria-pressed=true`). Verificado headless (`animationName: none`, `pegado`).
- **`/favoritos` → "tu álbum":** header editorial (antetítulo "lo que te gustó
  — NN" real + display "tu **álbum**" + estrella garabato) y vacío digno: Nota
  "página en blanco / tu álbum está esperando su primera foto…" + botón Explorar.
- **`/dev/album`** (guard NODE_ENV + noindex): muestrario con las tarjetas
  REALES y su `SaveButton` real, dentro de una `SessionProvider` simulada, para
  review sin login. Ejercita la lógica real (guard, animación, tostada).
- **Evidencia con navegador HEADLESS** (Puppeteer): viewport determinístico
  (1280 y 375, claro/oscuro, dsf 2), set antes / frame de la animación
  (congelado por CSS: `animation-play-state:paused` + `negative-delay`) /
  después + tostada. Puppeteer se instaló en una carpeta desechable — **NO se
  agregó al `package.json`** (es herramienta de captura, no dependencia de la
  app). Para autenticar el headless sin login real (contraseña desconocida) se
  interceptó `/api/auth/session` con una sesión falsa SOLO en ese navegador; no
  toca código. Cada combo corre en contexto incógnito aislado (si no, el
  broadcast de sesión de next-auth por localStorage contamina al siguiente).
- Archivos: `SaveButton.tsx` (reescrito), `ListingCard.tsx`, `page.tsx` (home),
  `buscar/page.tsx`, `usuarios/[id]/page.tsx`, `favoritos/page.tsx`,
  `dev/album/page.tsx` (nuevo). CSS de `.boton-corazon`/`.tostada`/keyframes:
  ya venían en `scrapbook.css` desde Fase 3.

### Fase 6b (mensajes + pro) — decisiones
- **Mensajes = pantalla tipo app:** marco .app-caja (el hilo scrollea, la página
  no), SIN footer (condicional por pathname en Footer — única pantalla).
  /mensajes = bandeja (filas .conv, cabecera "bandeja — NN" real, punto óxido
  de no-leídos); /mensajes/[id] = panel bandeja (desktop ≥900px, query real)
  + chat con ESTAMPILLA en la cabecera + contexto de la publicación.
- **Bandeja vacía:** Sobre + lacre, "todavía no hay cartas".
- **Estados de oferta TODOS mapeados** (ChatThread, solo clases): pendiente =
  papel pegado con cinta, borde 2px, rotado, precio XL, botones reales;
  aceptada = borde verde "aceptada · trato hecho"; rechazada / vencida (48hs) /
  cancelada / contraofertada = papel punteado atenuado con precio tachado.
  El cálculo de vencimiento, canActOnOffer y OfferActionButtons: INTACTOS.
- ✅ **Quirk de oferta vencida — ARREGLADO** (commit propio, cambio de
  comportamiento pedido por Matías): una oferta PENDING ya vencida ocultaba mal
  las acciones. Ahora `ChatThread` no muestra los botones si `expired` (el
  `expiresAt` ya pasó); el server sigue validando igual (rechaza con 409 si se
  intenta). Verificado en /dev/mensajes: vencida = 0 botones, pendiente = 3.
- **Pro:** precios y BENEFICIOS reales de constants.ts (PRO $1.990 con 2
  destacados; PRO+ $2.990 con 6 + estadísticas; el prototipo decía $4.900/
  $9.900 → NO se usaron). Card "trato $0" (real: el plan de arranque) con
  estado "tu plan actual" cuando no hay plan; con plan activo, chip + botón
  deshabilitado "Tu plan actual" (estado contemplado). subscribe()/MercadoPago/
  CancelButton INTACTOS. Ticket ilustrativo con duraciones REALES de
  BOOST_PLANS ("3 · 7 · 14 días" derivado del código, no "7 días" fijo).
  BoostPlans: piel a tokens, "el más elegido" en el de 7 días, CTA con días
  reales. Los claims de marketing del mockup (4x visitas, caso "cami") NO van.
- **/dev/mensajes y /dev/pro** (guard NODE_ENV): muestrarios con datos
  sintéticos/props para review sin sesión (mensajes reales exigen login).
  ChatThread demo ejercita el cálculo REAL de vencimiento y permisos.
- FAQ del mockup de pro: no existe contenido aprobado → no se inventó.

### Fase 6a (perfil + publicar) — decisiones
- **Pasaporte 100% real** (usuarios/[id]): sello 1 = verificación (estampado
  si VERIFIED, punteado si no); sello 2 = ventas reales (punteado "primera
  venta" con 0); sello 3 = antigüedad — estampado "miembro desde {año}" recién
  al AÑO de antigüedad; antes va punteado "primer año en trato" (así el
  usuario nuevo queda: verificación estampada + TODO lo demás punteado, el
  acuerdo de Fase 0 al pie de la letra); sello 4 = próximo hito de ventas
  (5→10→25→50→100→250→500), siempre punteado. Matasellos con ciudad/provincia
  REALES + "DESDE {año real}".
- **Sin datos inventados en perfil:** chips "responde rápido" y la bio del
  mockup NO van (no hay métrica de respuesta ni campo bio). Ficha con 3 datos
  reales: activas / ventas / desde. ("última venta" del mockup es computable
  con max(soldAt) — se puede sumar después si se quiere.)
- **Acciones del mockup que NO existen como feature** (seguir, compartir,
  chatear desde el perfil): no se inventaron.
- **Vista propia:** /cuenta no se tocó (sus componentes ya migraron en fases
  anteriores); una pasada de página propia queda anotada para QA (mezclado).
- **Publicar:** pasos editoriales 01-04, gate de verificado y submit INTACTOS.
  Lacre decorativo junto al submit. Vista previa viva (lee el form con watch,
  solo lectura) — sin ★ inventadas: muestra "vos" + check (el que publica
  está verificado, gate real). Verificada tipeando: título/precio/ciudad se
  reflejan al instante.
- **Paso sticker (flag):** `NEXT_PUBLIC_UI_SCRAPBOOK=1` — apagado por defecto
  (verificado: el paso no existe); prendido: 3 opciones decorativas que se
  pegan a la vista previa; estado FUERA del form (no valida, no bloquea, no
  se persiste). El flag NO está seteado en Vercel → prod queda sin el paso.
- **/dev/publicar** (guard NODE_ENV): muestrario del form sin sesión, para
  review — el gate real de /publicar quedó intacto.
- Editar publicación: contenedor 6xl + header editorial (misma piel).
- ⚠️ QA (Fase 8): contraste de las iniciales del Avatar dentro de la
  estampilla (fallback un poco pálido en tamaños grandes).

### Fase 5 (detalle) — decisiones
- **Fotos reales sin deformar:** la polaroid usa proporción FIJA 4/5 con
  object-cover (recorta, no estira); el lightbox muestra la foto completa
  (object-contain). Lógica de Gallery.tsx INTACTA (estado activo, teclado,
  zoom); solo cambió la piel + 2 props aditivas (`pie`, `rotulo`).
- **TACHADO A MANO: NO se shippeó** — la app no guarda historial de precios
  (no hay campo previousPrice en Listing). El componente TachadoGarabato quedó
  listo desde Fase 3. ⚠️ PENDIENTE DE BACKEND: si se quiere "precio anterior
  tachado", agregar campo + setearlo al editar precio (decisión aparte).
- **Colgante de precio:** verificado con `$ 12.500.000` inyectado al DOM —
  el clip-path es porcentual, la etiqueta estira sin overflow (128→171px).
  Usa `formatPrice` (el formateador real).
- **Estampilla del vendedor:** envuelve el `<Avatar>` real de la app — con
  foto usa la foto; sin foto cae al fallback de iniciales DENTRO del marco
  (verificado con el caso real "MB").
- **Estados reales → stickers:** SOLD→"vendido", RESERVED→"reservada",
  PAUSED→"pausada" (variante reservado, no existe en el prototipo). El árbol
  de acciones quedó EXACTO (dueño→OwnerActions; ACTIVE→Contactar+Ofertar;
  otro estado→aviso). Orden/variantes de Contactar y Ofertar sin tocar
  (internos compartidos con iOS).
- **Sin datos inventados:** el chip "responde rápido" del mockup NO va (no
  hay métrica de tiempo de respuesta); el rótulo dice "fotos de {nombre}"
  (más suave que "fotos reales de", aunque el consent del publicar lo
  respaldaría). "más de {nombre}" = query real de activas del vendedor.
- **Barra de compra mobile:** solo navegación (ancla #acciones) — cero
  lógica nueva; aparece solo para no-dueños con publicación ACTIVA.
- Se mantienen features reales que el prototipo no tenía: mapa de zona
  aproximada, estadísticas PRO+, calificaciones, denuncia.

### Fase 4 (home) — decisiones de DATOS REALES
- **Chip "12.400 tratos cerrados" del mockup: EXCLUIDO** (regla: nada de
  números inventados). En su lugar, claims verdaderos: "vendedores con dni",
  "0% comisión", "datos encriptados". Cuando haya volumen real, se puede
  reintroducir con `count()` de tratos SOLD reales.
- **Testimonio de "cami": EXCLUIDO** (utilería del mockup). La frase pegada
  lleva un mensaje de MARCA ("acá no hay perfiles truchos…") firmado
  "— la regla de la casa", con la estampilla del sticker-o + matasellos
  "TRATO · HECHO EN ARGENTINA · EST. {año real}". Cuando exista una reseña
  real y linda, se puede reemplazar por un testimonio verdadero.
- **Colgante del collage:** el mockup colgaba un precio fake ($ 260.000) →
  acá dice "0% comisión" (claim verdadero; un precio inventado en el hero
  parecería una publicación falsa).
- **Collage del hero = decoración editorial curada** (aria-hidden, estática):
  recortes de public/recortes/ + el sticker-o. NO son publicaciones vivas.
  Con next/image (+priority en la pieza grande y en la polaroid mobile);
  las rotaciones son transform puro → sin saltos de layout.
- **Pre-lanzamiento (grilla rala):** si hay <4 publicaciones, la grilla suma
  una tarjeta-invitación "tu lugar en el álbum" (borde punteado → /publicar)
  con el pie "se está armando la feria". El estado 100% vacío usa una Nota
  ("página en blanco"). Verificado con la base real (1 publicación).
- **"Cómo funciona" fue reemplazado** por la banda de confianza del prototipo
  (3 claims verdaderos: dni / ofertá en el chat / sin comisiones — las tres
  features existen). El copy de pasos vive igual en /registrarse y el flujo.
- **Destacados:** la sección solo se renderiza si hay `featuredUntil` vigente
  real (hoy no hay → no aparece; es lo esperado).
- **Emojis** 👋 y 🇦🇷 removidos del hero (regla del prototipo). El 🇦🇷 del
  footer queda para la fase del footer/QA.
- **Fix de cascada:** `.hero-flecha` necesitó especificidad `.hero .hero-flecha`
  porque scrapbook.css (importado después) le ganaba el display.
- HomeSearch re-skineado a tokens (solo piel — lo comparte la app iOS).
- ✅ El botón-corazón sobre las tarjetas de la grilla se hizo en Fase 7.

### Fase 3 (kit scrapbook + /dev/piezas)
- `src/app/scrapbook.css` — secciones 15/15b/15c/15d de base.css copiadas
  EXACTAS (verificado con diff byte a byte). Importado en el layout.
- `src/app/globals.css` — se completaron tokens que faltaban del prototipo:
  bloque `--esp-1..9` y aliases de fuente (`--fuente-ui/display/mono`).
- `src/components/scrapbook/piezas.tsx` — ~30 componentes CSS puros (cintas,
  polaroid, papeles, sujetadores, lacre, flores, destellos, estrellas, ransom,
  garabatos, correo, colgante, ticket, recorte die-cut...). Decorativos con
  aria-hidden + pointer-events-none; piezas con CONTENIDO (colgante, nota,
  frase pegada, tachado) accesibles.
- `src/components/scrapbook/sellos.tsx` — SelloGoma / Matasellos / MonoVichy
  ("use client"): SVG canónicos del prototipo con ids únicos por instancia
  vía useId() (deuda de Fase 0 SALDADA — 4 sellos conviven sin colisión).
  API con `etiqueta` → role="img" (contenido) o aria-hidden (decorativo).
- `src/app/dev/piezas/page.tsx` — muestrario interno. SOLO DEV: en producción
  `notFound()` (guard por NODE_ENV) + robots noindex. (La página compila en
  el build pero devuelve 404 en prod — es el guard de entorno estándar.)
- `public/recortes/*.png` — los 6 die-cut del prototipo (bici, lámpara,
  mochila, planta, silla, zapas-jordan).
- Nota: los sellos de lacre siguen el flip de tokens del prototipo en oscuro
  (variante "tinta" se aclara) — comportamiento EXACTO al prototipo.

### Fase 2 (componentes base)
- `src/app/globals.css` — ::selection y :focus-visible verdes; `.input/.label/
  .card/.field-error` re-skineados a tokens; `.aviso(--neutro)`, `.pestanas/
  .pestana`, rotaciones `.grilla-productos`, helpers `.navbar-papel/.barra-papel`
  (color-mix + blur).
- `src/components/ui/Button.tsx` — piel pastilla (primario verde, secundario
  tinta-outline, fantasma, danger rojo); variante nueva aditiva `tinta`; squish
  al click; disabled 45%. Comportamiento intacto.
- `src/components/ui/Badge.tsx` — piel chip (condensada mayúsculas + tokens).
- `src/components/ui/Sticker.tsx` — NUEVO (vinilo die-cut: nuevo/oferta/vendido/
  reservado/pro/pro-plus).
- `src/components/ui/Aviso.tsx` — NUEVO (aviso verde/neutro).
- `src/components/listings/ListingCard.tsx` — tarjeta-producto (marco cartulina
  4:5, precio condensado, pie editorial). ⚠️ compartida con iOS.
- `src/components/Navbar.tsx` — papel translúcido + blur, buscador pastilla,
  CTA verde, dropdown superficie, no-leídos en óxido.
- `src/components/Footer.tsx` — regla editorial 2px, rótulos condensados.
- `src/components/BottomNav.tsx` — barra papel + botón publicar sticker verde
  rotado con anillo cartulina. ⚠️ compartida con iOS.
- `src/components/chat/ChatThread.tsx` — burbujas (propia=tinta, otro=superficie)
  y botón enviar; SOLO clases. ⚠️ compartida con iOS.
- Grillas con `grilla-productos`: home, buscar, favoritos, usuarios/[id].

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
