import type { PostRow, PostStatus, PostType } from "@/types/database";

export type { PostRow, PostStatus, PostType };

/** Full post, as shown on the detail page. */
export type Post = PostRow;

/**
 * Subset of columns a listing card needs.
 * Requested explicitly in the `select()` so we don't fetch contact info and
 * links for 24 posts nobody is going to read yet.
 */
export const LIST_COLUMNS =
  "id, slug, tipo, titulo, descripcion, instrumento, genero_musical, ubicacion, ciudad_barrio, imagen_url, estado, created_at" as const;

export type PostListItem = Pick<
  PostRow,
  | "id"
  | "slug"
  | "tipo"
  | "titulo"
  | "descripcion"
  | "instrumento"
  | "genero_musical"
  | "ubicacion"
  | "ciudad_barrio"
  | "imagen_url"
  | "estado"
  | "created_at"
>;

/**
 * Public listing filters, already normalized from the search params.
 * The URL keeps its Spanish keys (`?tipo=`, `?genero=`…); see
 * `filtersFromSearchParams`.
 */
export type PostFilters = {
  type?: PostType;
  instrument?: string;
  genre?: string;
  location?: string;
  q?: string;
};
