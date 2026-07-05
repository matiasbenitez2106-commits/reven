"use client";

import dynamic from "next/dynamic";
import { MapPin } from "lucide-react";

// El mapa Leaflet se carga solo en el cliente (usa window).
const OsmMap = dynamic(() => import("./OsmMap"), {
  ssr: false,
  loading: () => <div className="h-full w-full animate-pulse bg-superficie-2" />,
});

// Ubicación APROXIMADA (no muestra dirección exacta). Gratis, sin API key.
export function LocationMap({
  lat,
  lng,
  label,
}: {
  lat: number | null;
  lng: number | null;
  label: string;
}) {
  if (lat == null || lng == null) {
    return (
      <div className="flex h-48 items-center justify-center rounded-m border border-linea bg-superficie-2 text-sm text-tinta-2">
        <MapPin className="mr-1 h-4 w-4" /> Zona: {label}
      </div>
    );
  }

  return (
    <div className="relative isolate h-48 overflow-hidden rounded-m border border-linea">
      <OsmMap lat={lat} lng={lng} />
      <div className="pointer-events-none absolute bottom-2 left-2 z-[1000] rounded-md bg-superficie px-2 py-1 text-xs text-tinta-2 shadow-sm">
        <MapPin className="mr-1 inline h-3 w-3" /> Zona aproximada · {label}
      </div>
      <div className="pointer-events-none absolute bottom-1 right-1 z-[1000] rounded bg-superficie px-1 text-[9px] leading-tight text-tinta-3">
        © MapTiler · OpenStreetMap
      </div>
    </div>
  );
}
