# App iOS · Fase 1 (paso 1) — Assessment de empaquetado

> Última actualización: 2026-06-29 · Rama: `feature/ios-capacitor` · NO tocar `main`, NO deploy.

## Qué se hizo en este paso (setup, sin cirugía)
- Se instaló Capacitor (`@capacitor/core`, `@capacitor/ios`, dev `@capacitor/cli`) y se agregó
  `capacitor.config.ts` (placeholder `webDir: "www"`).
- **La web NO se tocó**: Next sigue 100% SSR en apptrato.com. `tsc` y `next build` siguen en verde.
- **NO** se corrió `cap init` / `cap add ios` (genera el proyecto Xcode): requiere macOS. El build
  iOS va en la nube (Mac CI: Ionic Appflow / Codemagic / GitHub Actions con runner macOS).

## Frenos concretos del entorno (hallazgos)
- **Node local = 18**; **Capacitor 8 CLI exige Node ≥22** (`The Capacitor CLI requires NodeJS >=22`).
  El proyecto además ya es "sabor Node 20+" (paquetes que piden node ≥20). → **Prerrequisito: subir a
  Node 22 LTS** (también limpia la fricción de lockfile que ya vimos con npm).
- El build iOS necesita **Mac + Xcode + cuenta Apple Developer** (la app recién se prueba en iPhone con
  eso + build en la nube).

## El nudo: cómo bundlear un frontend que hoy es SSR
Trato es SSR-first: **las 35 páginas (`page.tsx`) son server components** que leen la sesión
(`getServerSession`) y consultan **Prisma directo** en el servidor, con `middleware` gateando rutas.
**Eso no se puede empaquetar**: un WebView carga archivos estáticos locales, no puede correr Node/SSR.

Dato clave: la mayoría de las pantallas traen sus datos **por Prisma en el server component, NO por una
API**. Hay GET de API solo para algunas cosas (búsqueda, mensajes, detalle parcial). Hay **49** componentes
`"use client"` y **~40** llamadas `fetch("/api/...")`, pero **relativas** (asumen mismo origen).

Implicancias para empaquetar:
1. **Falta superficie de API de lectura.** Para que un front empaquetado muestre perfil, detalle de
   artículo, bandeja, ofertas, mis-publicaciones, cuenta, etc., hay que **crear los GET JSON** que hoy no
   existen (esos datos se arman en el server component).
2. **Todo `fetch("/api/...")` relativo debe pasar a absoluto** (`https://www.apptrato.com/api/...`): en la
   app el origen es `capacitor://localhost`, así que `/api/...` apuntaría al bundle local, no al backend.
3. **Las pantallas pasan de server a client-rendered** (fetch + estado de carga), porque no hay SSR.
4. `middleware` (gateo de rutas) no corre en el bundle → el guard pasa a ser **client-side**.
5. `next/image` con optimización del server no aplica en estático → imágenes directas de Cloudinary.

### Opciones de approach (para decidir juntos)
- **A — Export estático del MISMO repo (`output: "export"`):** Next exporta solo si todo es client.
  Hoy fallaría (API routes + server components + middleware). Requeriría refactor enorme del repo de
  producción y arriesga romper la web. **No recomendado.**
- **B — Front de app separado (SPA client-only) que consume las APIs de apptrato.com:** un frontend
  liviano (Next con `output: export` 100% client, o Vite+React) que se empaqueta en `webDir` y pega a
  `https://www.apptrato.com/api`. La web de prod **no se toca**. Es el camino estándar para apps con
  backend SSR. **Recomendado.** Costo real: construir las **GET APIs** que faltan + reescribir las
  pantallas del alcance elegido como client + auth por token (abajo).
- **C — v1 acotada:** empaquetar solo el **núcleo del comprador** (home/búsqueda, detalle, chat, ofertas,
  cuenta, verificación) dejando admin afuera. Misma técnica que B pero menos pantallas → MVP más rápido.

## Autenticación (NextAuth) en el contexto app
- Hoy: NextAuth **JWT en cookie** (httpOnly, SameSite=Lax), provider Credentials (email+password).
- En la app el origen es `capacitor://localhost` → la cookie de apptrato.com es **cross-site**: SameSite=Lax
  **no la manda**. Forzar `SameSite=None` debilita la web y es frágil en WKWebView. **No recomendado.**
- **Recomendado: auth por token (bearer) para la app.** Endpoint de login que valida credenciales y
  devuelve un **token** (JWT firmado con `NEXTAUTH_SECRET`); se guarda en **almacenamiento seguro** del
  device (`@capacitor/preferences` + Keychain) y se manda como `Authorization: Bearer ...`. Las API routes
  aceptan sesión por cookie (web) **o** por token (app). Reutiliza la lógica de `authorize()` y el secreto
  que ya existen. Es trabajo acotado y limpio.

## Cámara de verificación en el WebView (iOS)
- **DNI (frente/dorso):** `<input type="file" accept="image/*" capture>` → usa el **picker nativo** de iOS.
  Anda en WKWebView sin plugin. Solo hace falta `NSCameraUsageDescription` en Info.plist.
- **Selfie en vivo:** `navigator.mediaDevices.getUserMedia({ video: { facingMode: "user" } })`. En WKWebView
  anda desde iOS 14.5 con permiso de cámara; Capacitor lo soporta. **Ya hay fallback** a `<input
  capture="user">`, así que si el stream falla, degrada a foto. **Riesgo: medio-bajo.**
- `face-api.js` (similitud de rostro) y `zxing` (PDF417 del DNI) son **JS del cliente** → corren igual en el
  WebView (más CPU/RAM, pero funcionan). Sin plugin nativo.
- Plugin nativo solo si más adelante se quiere mejor liveness/UX; **no es bloqueante** para v1.

## Esfuerzo y riesgo (realista)
- **Setup de Capacitor + harness iOS:** chico. **Hecho** (falta `cap add ios` en Mac/nube + Node 22).
- **Auth por token:** chico–medio. Bajo riesgo (reusa secreto y lógica actuales).
- **Bundle del frontend (lo grande):** **alto.** Es construir las GET APIs faltantes + reescribir las
  pantallas del alcance como client-rendered + URLs absolutas + guard client-side. Acotando a v1 (opción C)
  baja bastante.
- **Build/publicación iOS:** medio. Necesita Mac/nube + cuenta Apple ($99/año) + Info.plist (cámara) +
  revisión App Store (4.2.2 se cumple porque la UI va **empaquetada**, no es un webview del sitio en vivo).
- **Riesgo para la web de prod:** **nulo** si se hace por opción B/C (repo/app separados; la web no se toca).

## Recomendación
Ir por **B acotado a v1 (C)**: front de app separado que consume las APIs, **auth por token**, alcance
núcleo del comprador. Prerrequisitos antes de la cirugía: **Node 22** local y definir dónde vive el front
(¿carpeta `app/` en este repo, o repo aparte?). El harness de Capacitor ya queda listo en esta rama y es
trivial de mover según lo que elijamos.
