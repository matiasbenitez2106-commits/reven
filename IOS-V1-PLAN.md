# App iOS · Plan del v1 (núcleo del comprador + publicar/vender)

> Última actualización: 2026-06-29 · Rama: `feature/ios-capacitor`
> Backend (Fases 1–2) se commitea a `main` y se deploya (aditivo, web-safe).
> Frontend móvil vive en `feature/ios-capacitor` hasta estar listo. NO se toca la web de prod.

## Alcance v1
**Núcleo del comprador:** home/búsqueda, detalle de publicación, chat (bandeja + hilo, con ofertas
adentro — I13), ofertas recibidas, cuenta, verificación (**flujo ACTUAL**: DNI + selfie + face-api/zxing).
**Publicar/vender:** crear publicación con fotos, "mis publicaciones", marcar vendido.
**Fuera del v1:** `admin/*`, herramientas avanzadas de vendedor (destacar, suscripción, pagos).
**Después (no v1):** RENAPER/Didit se suma en **backend** (beneficia web + app por igual).

## Las 3 precisiones (decididas)
1. **`mobile/` AUTOCONTENIDA.** Tiene su **propio `package.json` + `node_modules` + install**. NO se
   agrega `workspaces` a la raíz → el `npm install` de Vercel/web queda **100% intacto**. El reuso de
   componentes va por **`tsconfig` paths** (`@/*` → `../src/*`) + **`experimental.externalDir: true`**.
   (El Capacitor que quedó instalado en la raíz durante el assessment se **reubica** a `mobile/` en la
   Fase 3 y se restaura la raíz.)
2. **Backend aditivo y SÍ se deploya.** Las GET APIs nuevas + `POST /api/auth/token` + el auth dual son
   **aditivos** y **web-safe** (no cambian el comportamiento web) → se commitean a `main` y se deployan,
   revisados. El **frontend móvil queda fuera de Vercel**.
3. **Autorización correcta en cada GET nueva.** Datos privados (cuenta, bandeja, mis-publicaciones,
   ofertas) **detrás del auth** (cookie web o bearer app). Datos públicos (perfil público, búsqueda,
   detalle de publicación) **públicos**, igual que en la web hoy.

## Estructura
```
trato/                  ← raíz = web SSR (Vercel buildea ESTO; package.json/lock SIN tocar)
  src/                  ← componentes + lib (se REUSAN desde mobile vía paths + externalDir)
  src/app/api/...       ← acá viven las GET APIs nuevas + /api/auth/token (Fases 1-2, van a main)
  mobile/               ← app Next (output:"export"), AUTOCONTENIDA (su package.json/lock/node_modules)
    app/                ← pantallas v1 (client-rendered)
    next.config.mjs     ← output:"export", images.unoptimized, experimental.externalDir
    tsconfig.json       ← paths: "@/*" → "../src/*"
    capacitor.config.ts ← webDir: "out"; appId com.apptrato.app
```

## Auth por token (Fase 1, a main)
- **`POST /api/auth/token`** (nuevo): valida email+password **reusando `authorize()`** de `auth.ts`
  (bcrypt, rate-limit, suspendido) y devuelve un **JWT firmado con `NEXTAUTH_SECRET`** usando
  **`next-auth/jwt` `encode`** (mismo formato que la sesión web; **sin dependencia nueva**).
- **Auth dual:** nuevo helper `getAuthedUser(req)` → primero `Authorization: Bearer` (`decode` con
  `NEXTAUTH_SECRET`), si no, cae a `getCurrentUser()` (cookie). Las API routes pasan a usarlo →
  aceptan **cookie (web) O bearer (app)**. La web no cambia.
- **Device:** token en **Keychain** vía `capacitor-secure-storage-plugin`. Abrir app: token válido →
  sesión; si no → login. Logout = borrar del Keychain.

## GET APIs (cada una reusa `lib/` + tipos; con su nivel de auth)
| Endpoint | Estado | Auth | Devuelve | Reusa |
|---|---|---|---|---|
| `GET /api/categories` | nuevo | público | `[{slug,name}]` | prisma.category |
| `GET /api/listings` (búsqueda/home) | existe | público | `{items,...}` | `searchListings` |
| `GET /api/listings/[id]` | extender | público | detalle + imágenes + vendedor (verif, ★, miembro/ventas) + mi-oferta (si auth) + elegibilidad reseña | `getListingBuyers`, `getSellerRatings`, `reviewTargetFor` |
| `GET /api/listings/[id]/buyers` | nuevo | dueño | candidatos para "marcar vendido" | `getListingBuyers` |
| `GET /api/users/[id]` (perfil) | nuevo | público | ★ vendedor/comprador, miembro/ventas, publicaciones | `getSellerRatings/BuyerRatings` |
| `GET /api/me` (cuenta) | existe | auth | datos de la cuenta | ✓ |
| `GET /api/me/listings` | nuevo | auth (dueño) | mis publicaciones + estado (active/sold/paused/reserved) | prisma |
| `GET /api/conversations` (bandeja) | nuevo/confirmar | auth | otra parte, último msg (kind), thumb, no-leídos, unlock | `resolveUnlockedConversations` |
| `GET /api/conversations/[id]` (cabecera) | nuevo | auth (participante) | otra parte + listing del hilo | prisma |
| `GET /api/conversations/[id]/messages` | existe | auth (participante) | mensajes (kind+offer) | ✓ |
| `GET /api/offers` (recibidas) | nuevo | auth (vendedor) | oferta + comprador + ★ + conversationId | `getBuyerRatings`, `proposerRole` |
| `GET /api/verification` | existe | auth | estado/detalle | ✓ |
| `GET /api/messages/unread`, `GET /api/notifications` | existen | auth | badges | ✓ |

**Mutaciones (ya son APIs, se reusan; solo suman aceptar bearer):** `POST /api/auth/register`,
`POST /api/listings` (publicar), `POST /api/upload` (fotos), `PATCH /api/listings/[id]` (marcar vendido /
pausar / reactivar / editar), `POST/PATCH /api/offers...`, `POST /api/conversations/[id]/messages`,
`POST /api/verification`, `POST /api/reviews`, `POST /api/favorites`.

## Reuso de componentes
**Tal cual** (presentacionales / `next/link` / `next/navigation`, andan en export):
`ListingCard`, `TrustMeta`, `Stars`, `Avatar`, `VerificationBadge`, `ProBadge`, `Badge`, `Logo`,
`ChatThread` + `OfferActionButtons` (ya con `onDone`/fetch), `MakeOfferButton`, `BuyerOfferStatus`,
`SearchFilters`, `HomeSearch`, `Gallery`, `ListingForm` + `ImageUploader` (publicar),
`ListingOwnerActions` (marcar vendido), `LoginForm`/`RegisterForm`, `VerificationFlow`, `LegalDoc`.

**3 adaptaciones transversales** (resuelven el 90% sin editar componente por componente):
1. **fetch shim:** reescribe `/api/...` → `https://www.apptrato.com/api/...` + agrega `Bearer`. Así
   todos los `fetch` existentes andan sin tocarlos.
2. **`useSession` shim:** `SessionProvider` propio basado en el token (lo usan `Navbar`,
   `NotificationBell`, `VerificationFlow`, `EmailVerifyBanner`, `SessionRefresh`).
3. **`next/image`:** `images.unoptimized = true` (fotos directas de Cloudinary).

**Se reescriben** (las páginas que hoy hacen SSR con Prisma): home, búsqueda, detalle, bandeja, hilo,
ofertas, cuenta, verificación, **publicar, mis-publicaciones, marcar-vendido** → páginas **client** que
`fetch`ean las GET APIs y reusan los componentes de arriba.
⚠️ Si un componente importa algo server-only (`@/lib/prisma`, `@/lib/auth`), no entra al bundle; el build
lo caza y se adapta ese caso.

## Nativo mínimo (Fase 5, en Mac/nube)
- `Info.plist`: `NSCameraUsageDescription` (cámara/verificación) + `NSPhotoLibraryUsageDescription` (picker).
- Ícono + splash: `@capacitor/assets` desde el logo de marca (`public/brand/`).
- `capacitor.config`: `appId com.apptrato.app`, `server.allowNavigation` a apptrato.com, `webDir: out`.
- `cap add ios` + `cap sync` corren en **macOS** (local o runner en la nube). Cuenta Apple Developer (US$99/año).

## Fases, destino y esfuerzo
| Fase | Qué | Destino | Tamaño | Días |
|---|---|---|---|---|
| **0 · Prereq** | Vos: Node 22 LTS. Yo: reinstall limpio + verificar lockfile sano (`npm ci` + build verdes) | main | XS | ~0,5 |
| **1 · Auth token** | `POST /api/auth/token` + `getAuthedUser` dual en las APIs | **main → deploy** | S–M | 1–2 |
| **2 · GET APIs** | las lecturas de la tabla (reusando lib/), con su auth correcta | **main → deploy** | M | 4–6 |
| **3 · Scaffold móvil** | `mobile/` autocontenida, Next export, shims (fetch/sesión/img), storage seguro, routing, reubicar Capacitor a `mobile/` + restaurar raíz; verificar que Vercel/web sigue igual | rama | M | 2–4 |
| **4 · Pantallas v1** | cablear las ~11 pantallas (comprador + publicar/vender) reusando componentes | rama | M–L | 6–9 |
| **5 · Nativo iOS** | permisos, ícono/splash, `cap add ios`, build en nube, Apple Dev | rama/nube | M | 2–4 |

Total grueso: **~3,5–4,5 semanas** de trabajo efectivo. Cada fase termina **verde y revisable** (diff antes
de seguir); la web de prod **no se toca** (las Fases 1–2 son aditivas y web-safe).

## Cuándo subir a Node 22 (momento exacto)
**Apenas aprobés y ANTES de la Fase 0** (antes de que yo toque código). Las Fases 1–2 técnicamente
compilan en Node 18, pero Capacitor 8 exige Node ≥22 y conviene tener el entorno limpio para todo el
tramo. Secuencia: vos subís a Node 22 → me avisás → Fase 0 (reinstall limpio en Node 22, lockfile sano,
`npm ci` + build verdes) → Fase 1.
