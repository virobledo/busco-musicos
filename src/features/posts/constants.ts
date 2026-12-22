import type { BadgeTone } from "@/components/ui/badge";
import type { PostStatus, PostType } from "@/types/database";

/* -------------------------------------------------------------------------- */
/* Post type                                                                  */
/* -------------------------------------------------------------------------- */

export const POST_TYPES = [
  {
    value: "busco_musico",
    label: "Busco músico",
    description: "Soy una banda o proyecto y necesito sumar a alguien.",
    tone: "busco",
  },
  {
    value: "me_ofrezco",
    label: "Me ofrezco",
    description: "Soy músico y quiero sumarme a un proyecto.",
    tone: "ofrezco",
  },
] as const satisfies ReadonlyArray<{
  value: PostType;
  label: string;
  description: string;
  tone: BadgeTone;
}>;

export const POST_TYPE_LABEL: Record<PostType, string> = {
  busco_musico: "Busco músico",
  me_ofrezco: "Me ofrezco",
};

export const POST_TYPE_TONE: Record<PostType, BadgeTone> = {
  busco_musico: "busco",
  me_ofrezco: "ofrezco",
};

/* -------------------------------------------------------------------------- */
/* Status                                                                     */
/* -------------------------------------------------------------------------- */

export const POST_STATUS_LABEL: Record<PostStatus, string> = {
  activo: "Activo",
  pausado: "Pausado",
  cerrado: "Cerrado",
};

export const POST_STATUS_TONE: Record<PostStatus, BadgeTone> = {
  activo: "busco",
  pausado: "muted",
  cerrado: "danger",
};

export const POST_STATUS_HELP: Record<PostStatus, string> = {
  activo: "Visible en el listado público.",
  pausado: "Oculto del listado. Solo lo ves vos.",
  cerrado: "Archivado. Ya no recibe contactos.",
};

/* -------------------------------------------------------------------------- */
/* Taxonomies                                                                 */
/*                                                                            */
/* These are suggestions, not a constraint: in the database `instrumento` and */
/* `genero_musical` are free `text` and the form uses <datalist>, so someone  */
/* can enter "theremin" even if it isn't on this list.                        */
/* If a strict taxonomy is needed later, these move to their own tables.      */
/* -------------------------------------------------------------------------- */

export const INSTRUMENTS = [
  "Voz",
  "Guitarra",
  "Guitarra criolla",
  "Bajo",
  "Batería",
  "Percusión",
  "Teclado",
  "Piano",
  "Acordeón",
  "Bandoneón",
  "Violín",
  "Violonchelo",
  "Contrabajo",
  "Saxo",
  "Trompeta",
  "Trombón",
  "Flauta",
  "Armónica",
  "Charango",
  "Quena",
  "Banjo",
  "Ukelele",
  "DJ / Producción",
  "Técnico de sonido",
] as const;

export const MUSIC_GENRES = [
  "Rock",
  "Pop",
  "Indie",
  "Metal",
  "Punk",
  "Hardcore",
  "Blues",
  "Jazz",
  "Funk",
  "Soul",
  "R&B",
  "Hip hop",
  "Electrónica",
  "Reggae",
  "Ska",
  "Cumbia",
  "Cuarteto",
  "Tango",
  "Folklore",
  "Chamamé",
  "Bossa nova",
  "Latin",
  "Reggaetón",
  "Clásica",
  "Coral",
  "Música de cámara",
  "Covers / Fiestas",
] as const;

/**
 * Closed list of locations: one per province, except Buenos Aires, which is
 * split into the capital and the three suburban belts. Free text made the
 * filter unreliable ("bs as" vs "Buenos Aires"); the DB column is still `text`.
 */
export const LOCATION_GROUPS = [
  {
    label: "Buenos Aires",
    options: ["CABA", "GBA Norte", "GBA Oeste", "GBA Sur", "Buenos Aires"],
  },
  {
    label: "Provincias",
    options: [
      "Catamarca",
      "Chaco",
      "Chubut",
      "Córdoba",
      "Corrientes",
      "Entre Ríos",
      "Formosa",
      "Jujuy",
      "La Pampa",
      "La Rioja",
      "Mendoza",
      "Misiones",
      "Neuquén",
      "Río Negro",
      "Salta",
      "San Juan",
      "San Luis",
      "Santa Cruz",
      "Santa Fe",
      "Santiago del Estero",
      "Tierra del Fuego",
      "Tucumán",
    ],
  },
] as const;

export const LOCATIONS = LOCATION_GROUPS.flatMap((group) => group.options);

export type Location = (typeof LOCATIONS)[number];

/** Maximum number of posts the public listing returns. */
export const POSTS_PER_PAGE = 24;

/* -------------------------------------------------------------------------- */
/* Cover image                                                                */
/*                                                                            */
/* These values must match the bucket's, defined in                           */
/* supabase/migrations/20260915120100_storage_avisos_imagenes.sql              */
/* -------------------------------------------------------------------------- */

export const IMAGE_BUCKET = "avisos-imagenes";

export const IMAGE_MAX_BYTES = 5 * 1024 * 1024; // 5 MB

export const IMAGE_ALLOWED_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
] as const;

/** Matching extensions, for the input's `accept` and the final file name. */
export const IMAGE_EXTENSIONS: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

export const IMAGE_ACCEPT = IMAGE_ALLOWED_TYPES.join(",");
