import { z } from "zod";

import type { PostType } from "@/types/database";

import { LOCATIONS } from "./constants";
import type { PostFilters } from "./types";

/* -------------------------------------------------------------------------- */
/* Helpers                                                                    */
/* -------------------------------------------------------------------------- */

const HTTP_ONLY = /^https?:\/\//i;

function optionalUrl(message: string) {
  return z
    .url(message)
    .max(600, "El link es demasiado largo.")
    .refine((value) => HTTP_ONLY.test(value), {
      message: "El link tiene que empezar con http:// o https://",
    })
    .nullable();
}

/**
 * Normalizes a value coming from a `FormData`: trims whitespace and turns the
 * empty string into `null`, which is what the database expects for optionals.
 */
function optional(value: FormDataEntryValue | null): string | null {
  if (typeof value !== "string") return null;
  const clean = value.trim();
  return clean === "" ? null : clean;
}

function required(value: FormDataEntryValue | null): string {
  return typeof value === "string" ? value.trim() : "";
}

/* -------------------------------------------------------------------------- */
/* Post schema                                                                */
/*                                                                            */
/* Keys are the real column names of `public.avisos` (in Spanish).            */
/* -------------------------------------------------------------------------- */

/** Limits mirror the CHECK constraints of `public.avisos`. */
export const postSchema = z.object({
  tipo: z.enum(["busco_musico", "me_ofrezco"], {
    message: "Elegí si buscás músico o te ofrecés.",
  }),

  titulo: z
    .string()
    .min(5, "El título necesita al menos 5 caracteres.")
    .max(120, "El título no puede superar los 120 caracteres."),

  descripcion: z
    .string()
    .min(20, "Contá un poco más: al menos 20 caracteres.")
    .max(5000, "La descripción no puede superar los 5000 caracteres."),

  instrumento: z
    .string()
    .min(2, "Indicá el instrumento.")
    .max(60, "El instrumento no puede superar los 60 caracteres."),

  genero_musical: z
    .string()
    .min(2, "Indicá el género musical.")
    .max(60, "El género no puede superar los 60 caracteres."),

  ubicacion: z.enum(LOCATIONS, "Elegí una ubicación de la lista."),

  ciudad_barrio: z
    .string()
    .min(2, "La ciudad o barrio necesita al menos 2 caracteres.")
    .max(80, "La ciudad o barrio no puede superar los 80 caracteres.")
    .nullable(),

  imagen_url: optionalUrl("La imagen no se subió correctamente."),
  youtube_url: optionalUrl("El link de YouTube no es una URL válida."),
  instagram_url: optionalUrl("El link de Instagram no es una URL válida."),
  otra_red_url: optionalUrl("El link no es una URL válida."),

  contacto_nombre: z
    .string()
    .min(2, "Poné un nombre de contacto.")
    .max(80, "El nombre no puede superar los 80 caracteres."),

  contacto_email: z
    .string()
    .toLowerCase()
    .pipe(z.email("El email de contacto no es válido.")),

  contacto_telefono: z
    .string()
    .min(6, "El teléfono parece incompleto.")
    .max(30, "El teléfono no puede superar los 30 caracteres.")
    .nullable(),

  estado: z.enum(["activo", "pausado", "cerrado"]).default("activo"),
});

export type PostInput = z.infer<typeof postSchema>;

/** Raw form values, to repopulate it when validation fails. */
export type PostFormValues = {
  tipo: string;
  titulo: string;
  descripcion: string;
  instrumento: string;
  genero_musical: string;
  ubicacion: string;
  ciudad_barrio: string;
  imagen_url: string;
  youtube_url: string;
  instagram_url: string;
  otra_red_url: string;
  contacto_nombre: string;
  contacto_email: string;
  contacto_telefono: string;
  estado: string;
};

/** Turns the form's `FormData` into the object Zod validates. */
export function postFromFormData(formData: FormData) {
  return {
    tipo: required(formData.get("tipo")),
    titulo: required(formData.get("titulo")),
    descripcion: required(formData.get("descripcion")),
    instrumento: required(formData.get("instrumento")),
    genero_musical: required(formData.get("genero_musical")),
    ubicacion: required(formData.get("ubicacion")),
    ciudad_barrio: optional(formData.get("ciudad_barrio")),
    imagen_url: optional(formData.get("imagen_url")),
    youtube_url: optional(formData.get("youtube_url")),
    instagram_url: optional(formData.get("instagram_url")),
    otra_red_url: optional(formData.get("otra_red_url")),
    contacto_nombre: required(formData.get("contacto_nombre")),
    contacto_email: required(formData.get("contacto_email")),
    contacto_telefono: optional(formData.get("contacto_telefono")),
    estado: required(formData.get("estado")) || "activo",
  };
}

/** Same data but as strings, for each input's `defaultValue`. */
export function valuesFromFormData(formData: FormData): PostFormValues {
  const raw = postFromFormData(formData);
  return {
    ...raw,
    ciudad_barrio: raw.ciudad_barrio ?? "",
    imagen_url: raw.imagen_url ?? "",
    youtube_url: raw.youtube_url ?? "",
    instagram_url: raw.instagram_url ?? "",
    otra_red_url: raw.otra_red_url ?? "",
    contacto_telefono: raw.contacto_telefono ?? "",
  };
}

/**
 * First error per field. Done by hand instead of `flatten()` to return a
 * simple, serializable shape to the client.
 */
export function errorsByField(error: z.ZodError): Record<string, string> {
  const errors: Record<string, string> = {};
  for (const issue of error.issues) {
    const field = String(issue.path[0] ?? "_");
    errors[field] ??= issue.message;
  }
  return errors;
}

/* -------------------------------------------------------------------------- */
/* Listing filters                                                            */
/* -------------------------------------------------------------------------- */

const VALID_TYPES = new Set<string>(["busco_musico", "me_ofrezco"]);
const VALID_LOCATIONS = new Set<string>(LOCATIONS);

/**
 * Characters that break PostgREST's `?or=` syntax and `ilike` patterns.
 * They are dropped before building the query.
 */
function sanitizeSearchText(value: string) {
  return value.replace(/[,()%*\\"]/g, " ").replace(/\s+/g, " ").trim();
}

function firstValue(value: string | string[] | undefined) {
  return (Array.isArray(value) ? value[0] : value)?.trim() ?? "";
}

export type RawSearchParams = Record<string, string | string[] | undefined>;

/**
 * Normalizes the home page search params into typed, safe filters.
 * The URL keys stay in Spanish because they are visible to the user.
 */
export function filtersFromSearchParams(params: RawSearchParams): PostFilters {
  const type = firstValue(params.tipo);
  const instrument = sanitizeSearchText(firstValue(params.instrumento));
  const genre = sanitizeSearchText(firstValue(params.genero));
  const location = firstValue(params.ubicacion);
  const q = sanitizeSearchText(firstValue(params.q)).slice(0, 80);

  return {
    type: VALID_TYPES.has(type) ? (type as PostType) : undefined,
    instrument: instrument.slice(0, 60) || undefined,
    genre: genre.slice(0, 60) || undefined,
    location: VALID_LOCATIONS.has(location) ? location : undefined,
    q: q || undefined,
  };
}

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export function isSlug(value: string): boolean {
  return value.length <= 100 && SLUG_RE.test(value);
}

/** Postgres throws if you pass a malformed uuid; check beforehand. */
export function isUuid(value: string): boolean {
  return UUID_RE.test(value);
}
