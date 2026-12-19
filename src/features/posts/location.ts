import type { PostRow } from "./types";

/** "Villa Crespo, CABA", or just "CABA" when there's no city/neighborhood. */
export function formatLocation(
  post: Pick<PostRow, "ubicacion" | "ciudad_barrio">,
) {
  return post.ciudad_barrio
    ? `${post.ciudad_barrio}, ${post.ubicacion}`
    : post.ubicacion;
}
