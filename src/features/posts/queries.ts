import { createSupabasePublicClient } from "@/lib/supabase/public";
import { createSupabaseServerClient } from "@/lib/supabase/server";

import { POSTS_PER_PAGE } from "./constants";
import { isSlug, isUuid } from "./schemas";
import {
  LIST_COLUMNS,
  type Post,
  type PostFilters,
  type PostListItem,
} from "./types";

/* -------------------------------------------------------------------------- */
/* Public listing                                                             */
/* -------------------------------------------------------------------------- */

/**
 * Active posts, with optional filters. Public: no session required.
 *
 * The `.eq("estado", "activo")` is redundant with the RLS policy for an
 * anonymous visitor, but not for a logged-in user: without it, the owner
 * would see their own paused posts mixed into the public listing.
 */
export async function listPosts(
  filters: PostFilters = {},
): Promise<{ posts: PostListItem[]; total: number }> {
  const supabase = await createSupabaseServerClient();

  // `count: "exact"` counts every match, not just the page capped by `limit`.
  let query = supabase
    .from("avisos")
    .select(LIST_COLUMNS, { count: "exact" })
    .eq("estado", "activo")
    .order("created_at", { ascending: false })
    .limit(POSTS_PER_PAGE);

  if (filters.type) {
    query = query.eq("tipo", filters.type);
  }
  if (filters.instrument) {
    // `ilike` without wildcards = exact, case-insensitive comparison.
    query = query.ilike("instrumento", filters.instrument);
  }
  if (filters.genre) {
    query = query.ilike("genero_musical", filters.genre);
  }
  if (filters.location) {
    query = query.eq("ubicacion", filters.location);
  }
  if (filters.q) {
    query = query.or(
      `titulo.ilike.%${filters.q}%,descripcion.ilike.%${filters.q}%`,
    );
  }

  const { data, count, error } = await query;

  if (error) {
    throw new Error(`No pudimos traer los avisos: ${error.message}`);
  }

  const posts = data ?? [];
  return { posts, total: count ?? posts.length };
}

/* -------------------------------------------------------------------------- */
/* Detail                                                                     */
/* -------------------------------------------------------------------------- */

/**
 * A post by id, or `null` if it doesn't exist or isn't visible.
 *
 * "Not visible" is decided by RLS: a paused or closed post returns `null` for
 * anyone who isn't the owner, without filtering here.
 */
export async function getPost(param: string): Promise<Post | null> {
  // Links from before slugs existed carry the UUID; the pages redirect those.
  const column = isUuid(param) ? "id" : isSlug(param) ? "slug" : null;
  if (!column) return null;

  const supabase = await createSupabaseServerClient();

  const { data, error } = await supabase
    .from("avisos")
    .select("*")
    .eq(column, param)
    .maybeSingle();

  if (error) {
    throw new Error(`No pudimos traer el aviso: ${error.message}`);
  }

  return data;
}

/* -------------------------------------------------------------------------- */
/* User dashboard                                                             */
/* -------------------------------------------------------------------------- */

/** All of the user's posts, in any status. */
export async function listMyPosts(userId: string): Promise<Post[]> {
  const supabase = await createSupabaseServerClient();

  const { data, error } = await supabase
    .from("avisos")
    .select("*")
    .eq("user_id", userId)
    .order("created_at", { ascending: false });

  if (error) {
    throw new Error(`No pudimos traer tus avisos: ${error.message}`);
  }

  return data ?? [];
}

/* -------------------------------------------------------------------------- */
/* SEO (anonymous, cacheable)                                                 */
/* -------------------------------------------------------------------------- */

/** Active posts for `sitemap.xml`, newest first. */
export async function listSitemapPosts(): Promise<
  Pick<Post, "slug" | "updated_at">[]
> {
  const supabase = createSupabasePublicClient();

  const { data, error } = await supabase
    .from("avisos")
    .select("slug, updated_at")
    .eq("estado", "activo")
    .order("updated_at", { ascending: false })
    .limit(5000);

  if (error) {
    throw new Error(`No pudimos armar el sitemap: ${error.message}`);
  }

  return data ?? [];
}

/** What the share image of an active post needs, or `null`. */
export async function getPostForShareImage(
  slug: string,
): Promise<Pick<
  Post,
  "titulo" | "tipo" | "instrumento" | "ubicacion" | "ciudad_barrio"
> | null> {
  if (!isSlug(slug)) return null;

  const supabase = createSupabasePublicClient();

  const { data } = await supabase
    .from("avisos")
    .select("titulo, tipo, instrumento, ubicacion, ciudad_barrio")
    .eq("slug", slug)
    .eq("estado", "activo")
    .maybeSingle();

  return data;
}
