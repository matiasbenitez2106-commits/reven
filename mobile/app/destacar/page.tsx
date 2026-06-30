import { EnConstruccion } from "@mobile/components/EnConstruccion";

// Destacar es una feature PAGA (MercadoPago): diferida en el v1 de la app. El botón
// "Destacar" de ListingOwnerActions cae acá (vía la regla de routes.ts) en vez de a
// un link muerto. Pantalla real: una tanda posterior.
export default function DestacarPage() {
  return <EnConstruccion titulo="Destacar publicación" />;
}
