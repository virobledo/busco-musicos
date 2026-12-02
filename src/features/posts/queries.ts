import { createSupabaseServerClient } from "@/lib/supabase/server";

import { POSTS_PER_PAGE } from "./constants";
import { isUuid } from "./schemas";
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
): Promise<PostListItem[]> {
  const supabase = await createSupabaseServerClient();

  let query = supabase
    .from("avisos")
    .select(LIST_COLUMNS)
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
    query = query.ilike("ubicacion", `%${filters.location}%`);
  }
  if (filters.q) {
    query = query.or(
      `titulo.ilike.%${filters.q}%,descripcion.ilike.%${filters.q}%`,
    );
  }

  const { data, error } = await query;

  if (error) {
    throw new Error(`No pudimos traer los avisos: ${error.message}`);
  }

  return data ?? [];
}

/**
 * Locations already used in active posts, to suggest them in the filter.
 * PostgREST doesn't expose `DISTINCT`, so we dedupe here over a bounded
 * sample.
 */
export async function listLocations(): Promise<string[]> {
  const supabase = await createSupabaseServerClient();

  const { data, error } = await supabase
    .from("avisos")
    .select("ubicacion")
    .eq("estado", "activo")
    .order("created_at", { ascending: false })
    .limit(300);

  if (error || !data) return [];

  return [...new Set(data.map((row) => row.ubicacion))].sort((a, b) =>
    a.localeCompare(b, "es"),
  );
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
export async function getPost(id: string): Promise<Post | null> {
  if (!isUuid(id)) return null;

  const supabase = await createSupabaseServerClient();

  const { data, error } = await supabase
    .from("avisos")
    .select("*")
    .eq("id", id)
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
