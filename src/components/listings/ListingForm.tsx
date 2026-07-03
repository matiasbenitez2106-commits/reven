"use client";

import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { AlertCircle, MapPin, Check, ShieldCheck, Lock } from "lucide-react";
import { listingSchema, type ListingInput } from "@/lib/validations";
import { AR_PROVINCES, CONDITION_LABELS } from "@/lib/constants";
import { formatPrice } from "@/lib/utils";
import { Button } from "@/components/ui/Button";
import { Sticker } from "@/components/ui/Sticker";
import { SelloLacre, CintaWashi, Pila } from "@/components/scrapbook";
import { ImageUploader, type UploadedImage } from "./ImageUploader";

interface Props {
  categories: { id: string; name: string }[];
  listingId?: string;
  initial?: Partial<ListingInput> & { images?: UploadedImage[] };
  // App: si se pasa, reemplaza la navegación web tras guardar (recibe el id de la
  // publicación creada/editada). Sin onDone, el comportamiento web es idéntico.
  onDone?: (id: string) => void;
}

// Paso "pegale un sticker": SOLO visual, detrás del flag. Nunca valida, nunca
// bloquea, no se persiste — solo decora la vista previa.
const UI_SCRAPBOOK = process.env.NEXT_PUBLIC_UI_SCRAPBOOK === "1";

export function ListingForm({ categories, listingId, initial, onDone }: Props) {
  const router = useRouter();
  const isEdit = Boolean(listingId);
  const [images, setImages] = useState<UploadedImage[]>(initial?.images ?? []);
  const [coords, setCoords] = useState<{ lat: number; lng: number } | null>(
    initial?.latitude != null && initial?.longitude != null
      ? { lat: initial.latitude, lng: initial.longitude }
      : null
  );
  const [serverError, setServerError] = useState<string | null>(null);
  // En publicaciones nuevas exigimos confirmar que las fotos son propias y reales.
  const [photoConsent, setPhotoConsent] = useState(isEdit);
  // Decorativo puro (flag): "" = sin sticker.
  const [stickerDemo, setStickerDemo] = useState<"" | "nuevo" | "oferta">("");

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<ListingInput>({
    resolver: zodResolver(listingSchema),
    defaultValues: {
      title: initial?.title ?? "",
      description: initial?.description ?? "",
      price: initial?.price ?? undefined,
      categoryId: initial?.categoryId ?? "",
      condition: initial?.condition ?? undefined,
      province: initial?.province ?? "",
      city: initial?.city ?? "",
      neighborhood: initial?.neighborhood ?? "",
      latitude: initial?.latitude ?? null,
      longitude: initial?.longitude ?? null,
      images: initial?.images ?? [],
    },
  });

  // Mantiene sincronizadas las imágenes con el form (para validación)
  useEffect(() => {
    setValue("images", images, { shouldValidate: false });
  }, [images, setValue]);

  // Vista previa viva (solo lectura del form; no toca la validación)
  const previaTitulo = watch("title");
  const previaPrecio = watch("price");
  const previaCiudad = watch("city");

  function useMyLocation() {
    if (!navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lat = pos.coords.latitude;
        const lng = pos.coords.longitude;
        setCoords({ lat, lng });
        setValue("latitude", lat);
        setValue("longitude", lng);
      },
      () => setServerError("No pudimos obtener tu ubicación.")
    );
  }

  async function onValid(data: ListingInput) {
    setServerError(null);
    if (!photoConsent) {
      setServerError(
        "Confirmá que las fotos son tuyas y reales (tomadas por vos del producto)."
      );
      return;
    }
    const payload = { ...data, images, latitude: coords?.lat ?? null, longitude: coords?.lng ?? null };
    const res = await fetch(isEdit ? `/api/listings/${listingId}` : "/api/listings", {
      method: isEdit ? "PATCH" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (!res.ok) {
      const j = await res.json().catch(() => ({}));
      setServerError(j.error || "No se pudo guardar la publicación.");
      return;
    }
    const j = await res.json();
    const id = isEdit ? (listingId as string) : j.id;
    if (onDone) {
      onDone(id);
    } else {
      router.push(`/articulos/${id}`);
      router.refresh();
    }
  }

  const numeroPrecio = Number(previaPrecio);
  const precioPrevia = Number.isFinite(numeroPrecio) && numeroPrecio > 0 ? formatPrice(numeroPrecio) : "$ —";

  return (
    <div className="publicar-grilla">
      <form onSubmit={handleSubmit(onValid)} className="form-publicar">
        {serverError && (
          <div className="aviso mb-4" style={{ background: "var(--oxido-tinte)", borderColor: "color-mix(in srgb, var(--oxido) 30%, transparent)" }}>
            <AlertCircle className="h-4 w-4 shrink-0 text-oxido-texto" aria-hidden="true" />
            <span>{serverError}</span>
          </div>
        )}

        {/* ── 01 · fotos ── */}
        <section className="paso">
          <div className="paso-cabeza">
            <p className="antetitulo">01 — las fotos</p>
            <h2 className="titulo">mostralo como es</h2>
            <p className="mt-2 text-xs text-tinta-2">
              Subí <strong className="text-tinta">fotos reales del producto, tomadas por vos</strong>. No se admiten
              imágenes de internet, catálogos ni de terceros. Las publicaciones con fotos no
              genuinas se eliminan.
            </p>
          </div>
          <ImageUploader value={images} onChange={setImages} />
          {errors.images && <p className="field-error">{errors.images.message as string}</p>}
          {!isEdit && (
            <label className="mt-4 flex items-start gap-2.5 rounded-m bg-verde-tinte p-3 text-xs text-tinta">
              <input
                type="checkbox"
                checked={photoConsent}
                onChange={(e) => {
                  setPhotoConsent(e.target.checked);
                  if (e.target.checked) setServerError(null);
                }}
                className="mt-0.5 h-4 w-4 rounded border-linea text-verde focus:ring-verde"
              />
              <span>
                Confirmo que las fotos son <strong>mías y reales</strong>, tomadas por mí del
                producto que estoy vendiendo, y que la publicación es auténtica.
              </span>
            </label>
          )}
        </section>

        {/* ── 02 · datos ── */}
        <section className="paso">
          <div className="paso-cabeza">
            <p className="antetitulo">02 — los datos</p>
            <h2 className="titulo">contá qué es</h2>
          </div>
          <div className="paso-campos">
            <div>
              <label className="label" htmlFor="title">Título</label>
              <input id="title" className="input" placeholder="Ej: Bicicleta rodado 29" {...register("title")} />
              {errors.title && <p className="field-error">{errors.title.message}</p>}
            </div>

            <div>
              <label className="label" htmlFor="description">Descripción</label>
              <textarea
                id="description"
                rows={5}
                className="input"
                placeholder="Contá el estado, antigüedad, motivo de venta, etc."
                {...register("description")}
              />
              {errors.description && <p className="field-error">{errors.description.message}</p>}
            </div>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div>
                <label className="label" htmlFor="categoryId">Categoría</label>
                <select id="categoryId" className="input" defaultValue={initial?.categoryId ?? ""} {...register("categoryId")}>
                  <option value="" disabled>Elegí...</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
                {errors.categoryId && <p className="field-error">{errors.categoryId.message}</p>}
              </div>
              <div>
                <label className="label" htmlFor="condition">Condición</label>
                <select id="condition" className="input" defaultValue={initial?.condition ?? ""} {...register("condition")}>
                  <option value="" disabled>Elegí...</option>
                  {Object.entries(CONDITION_LABELS).map(([v, l]) => (
                    <option key={v} value={v}>{l}</option>
                  ))}
                </select>
                {errors.condition && <p className="field-error">{errors.condition.message}</p>}
              </div>
            </div>
          </div>
        </section>

        {/* ── 03 · precio ── */}
        <section className="paso">
          <div className="paso-cabeza">
            <p className="antetitulo">03 — el precio</p>
            <h2 className="titulo">poné tu número</h2>
          </div>
          <div className="paso-campos">
            <div>
              <label className="label" htmlFor="price">Precio (ARS)</label>
              <div className="campo-precio">
                <span className="prefijo" aria-hidden="true">$</span>
                <input id="price" type="number" min={0} step={1} placeholder="0" {...register("price")} />
              </div>
              {errors.price && <p className="field-error">{errors.price.message}</p>}
            </div>
          </div>
        </section>

        {/* ── 04 · ubicación ── */}
        <section className="paso">
          <div className="paso-cabeza">
            <p className="antetitulo">04 — la zona</p>
            <h2 className="titulo">dónde está</h2>
          </div>
          <div className="paso-campos">
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
              <div>
                <label className="label" htmlFor="province">Provincia</label>
                <select id="province" className="input" defaultValue={initial?.province ?? ""} {...register("province")}>
                  <option value="" disabled>Elegí...</option>
                  {AR_PROVINCES.map((p) => (
                    <option key={p} value={p}>{p}</option>
                  ))}
                </select>
                {errors.province && <p className="field-error">{errors.province.message}</p>}
              </div>
              <div>
                <label className="label" htmlFor="city">Ciudad</label>
                <input id="city" className="input" placeholder="Ej: Rosario" {...register("city")} />
                {errors.city && <p className="field-error">{errors.city.message}</p>}
              </div>
              <div>
                <label className="label" htmlFor="neighborhood">Barrio (opcional)</label>
                <input id="neighborhood" className="input" placeholder="Ej: Centro" {...register("neighborhood")} />
              </div>
            </div>
            <button
              type="button"
              onClick={useMyLocation}
              className="inline-flex w-fit items-center gap-2 rounded-pastilla border border-linea px-4 py-2 text-sm text-tinta transition hover:border-tinta"
            >
              {coords ? <Check className="h-4 w-4 text-verde-texto" /> : <MapPin className="h-4 w-4" />}
              {coords ? "Ubicación capturada" : "Usar mi ubicación actual (mejora la búsqueda por cercanía)"}
            </button>
            <p className="flex items-center gap-1.5 text-xs text-tinta-2">
              <Lock className="h-3.5 w-3.5 shrink-0 text-verde-texto" aria-hidden="true" />
              Solo mostramos tu barrio o zona, nunca tu dirección exacta.
            </p>
          </div>
        </section>

        {/* ── 05 · sticker (SOLO visual, detrás del flag; jamás bloquea el envío) ── */}
        {UI_SCRAPBOOK && (
          <section className="paso">
            <div className="paso-cabeza">
              <p className="antetitulo">05 — el toque</p>
              <h2 className="titulo">
                pegale un sticker<span className="opcional">opcional · solo se ve acá</span>
              </h2>
            </div>
            <div className="fila-stickers" role="group" aria-label="Sticker decorativo de la vista previa">
              <button
                type="button"
                className={`opcion-sticker ${stickerDemo === "" ? "opcion-sticker--activa" : ""}`}
                aria-pressed={stickerDemo === ""}
                onClick={() => setStickerDemo("")}
              >
                <span className="font-etiqueta text-xs uppercase tracking-[0.06em] text-tinta-2">sin sticker</span>
              </button>
              <button
                type="button"
                className={`opcion-sticker ${stickerDemo === "nuevo" ? "opcion-sticker--activa" : ""}`}
                aria-pressed={stickerDemo === "nuevo"}
                onClick={() => setStickerDemo("nuevo")}
              >
                <Sticker kind="nuevo">nuevo</Sticker>
              </button>
              <button
                type="button"
                className={`opcion-sticker ${stickerDemo === "oferta" ? "opcion-sticker--activa" : ""}`}
                aria-pressed={stickerDemo === "oferta"}
                onClick={() => setStickerDemo("oferta")}
              >
                <Sticker kind="oferta">oferta</Sticker>
              </button>
            </div>
          </section>
        )}

        {/* ── envío (lógica intacta) ── */}
        <div className="cta-publicar">
          <div className="cta-fila">
            <Button type="submit" size="lg" loading={isSubmitting}>
              {isEdit ? "Guardar cambios" : "Publicá gratis"}
            </Button>
            <SelloLacre rot="8deg" style={{ width: "2.4rem", height: "2.4rem" }} />
            <span className="etiqueta">sin comisiones · lo ve gente verificada</span>
            <Button type="button" variant="ghost" onClick={() => router.back()}>
              Cancelar
            </Button>
          </div>
          <div className="aviso aviso--neutro">
            <ShieldCheck className="h-4 w-4 shrink-0 text-tinta-2" aria-hidden="true" />
            <span>Publicá solo cosas tuyas y con fotos reales. Las publicaciones truchas se dan de baja.</span>
          </div>
        </div>
      </form>

      {/* ── vista previa (desktop): espejo de lo que se está cargando ── */}
      <aside className="vista-previa" aria-label="Vista previa de tu publicación">
        <div className="halftone" aria-hidden="true" />
        <p className="etiqueta etiqueta-rotulo relative z-[1] mb-3">vista previa</p>
        <Pila className="previa-marco">
          <CintaWashi variante="vichy-verde" />
          <div className="relative">
            <div className="relative aspect-[4/5] w-full overflow-hidden rounded-s border-4 border-recorte bg-superficie-2 shadow-tarjeta">
              {stickerDemo && (
                <span className="absolute -left-1 top-3 z-[2]">
                  <Sticker kind={stickerDemo}>{stickerDemo}</Sticker>
                </span>
              )}
              {images[0] ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={images[0].url} alt="Así se ve tu publicación" className="h-full w-full object-cover" />
              ) : (
                <div className="grid h-full w-full place-items-center p-4 text-center text-xs text-tinta-3">
                  tu primera foto va a aparecer acá
                </div>
              )}
            </div>
            <div className="px-0.5 pt-3">
              <div className="flex items-baseline justify-between gap-2">
                <span className="font-etiqueta text-[1.0625rem] font-bold text-tinta">{precioPrevia}</span>
                <span className="etiqueta max-w-[10ch] truncate">{previaCiudad || "tu zona"}</span>
              </div>
              <p className="mt-0.5 line-clamp-1 text-sm font-medium text-tinta">
                {previaTitulo || "tu artículo"}
              </p>
              <div className="mt-1.5 flex items-center gap-1.5 text-xs text-tinta-2">
                <span>vos</span>
                <ShieldCheck className="h-3.5 w-3.5 text-verde" aria-hidden="true" />
              </div>
            </div>
          </div>
        </Pila>
        <span className="etiqueta mt-4 block">así la ve la gente cuando busca</span>
      </aside>
    </div>
  );
}
