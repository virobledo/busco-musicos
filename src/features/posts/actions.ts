"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { PostStatus } from "@/types/database";

import { IMAGE_BUCKET } from "./constants";
import { pathFromPublicUrl } from "./image";
import {
  errorsByField,
  isUuid,
  postFromFormData,
  postSchema,
  valuesFromFormData,
} from "./schemas";
import type {
  PostFormState,
  RevealEmailState,
  SimpleActionState,
} from "./state";
import { requireUser } from "../auth/queries";

/**
 * Invalidates the views that show posts.
 * Uses the internal route paths (`/my-posts`, `/posts/:id`), not the public
 * Spanish URLs: with rewrites, `revalidatePath` needs the destination path
 * (see `next.config.ts`).
 */
function revalidatePosts() {
  revalidatePath("/");
  revalidatePath("/my-posts");
  // Every detail page: the action only knows the id, the URL holds the slug.
  revalidatePath("/posts/[id]", "page");
}

/**
 * Deletes an image from the bucket on the server.
 * Best-effort: if it fails, the post is already saved and aborting isn't worth it.
 */
async function deleteImageIfOwned(url: string | null) {
  if (!url) return;
  const path = pathFromPublicUrl(url);
  if (!path) return;

  const supabase = await createSupabaseServerClient();
  await supabase.storage.from(IMAGE_BUCKET).remove([path]);
}

function nextAttempt(prevState: PostFormState) {
  return (prevState.attempt ?? 0) + 1;
}

/* -------------------------------------------------------------------------- */
/* Create                                                                     */
/* -------------------------------------------------------------------------- */

export async function createPost(
  prevState: PostFormState,
  formData: FormData,
): Promise<PostFormState> {
  const user = await requireUser("/avisos/nuevo");

  const parsed = postSchema.safeParse(postFromFormData(formData));

  if (!parsed.success) {
    return {
      errors: errorsByField(parsed.error),
      values: valuesFromFormData(formData),
      attempt: nextAttempt(prevState),
    };
  }

  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("avisos")
    .insert({ ...parsed.data, user_id: user.id })
    .select("slug")
    .single();

  if (error || !data) {
    console.error("createPost", error);
    return {
      error: "No pudimos publicar el aviso. Probá de nuevo en un momento.",
      values: valuesFromFormData(formData),
      attempt: nextAttempt(prevState),
    };
  }

  revalidatePosts();
  redirect(`/avisos/${data.slug}?publicado=1`);
}

/* -------------------------------------------------------------------------- */
/* Edit                                                                       */
/* -------------------------------------------------------------------------- */

/**
 * The `id` arrives via `.bind()` from the component, not via the FormData: that
 * way the update can't be re-pointed at another post by tampering with the HTML.
 * The `.eq("user_id")` and RLS would block it anyway.
 */
export async function updatePost(
  id: string,
  prevState: PostFormState,
  formData: FormData,
): Promise<PostFormState> {
  const user = await requireUser(`/avisos/${id}/editar`);

  if (!isUuid(id)) {
    return {
      error: "El aviso que querés editar no existe.",
      attempt: nextAttempt(prevState),
    };
  }

  const parsed = postSchema.safeParse(postFromFormData(formData));

  if (!parsed.success) {
    return {
      errors: errorsByField(parsed.error),
      values: valuesFromFormData(formData),
      attempt: nextAttempt(prevState),
    };
  }

  const supabase = await createSupabaseServerClient();

  // Read the previous image so it can be cleaned up if it changed.
  const { data: previous } = await supabase
    .from("avisos")
    .select("imagen_url, slug")
    .eq("id", id)
    .eq("user_id", user.id)
    .maybeSingle();

  if (!previous) {
    return {
      error: "Ese aviso no existe o no es tuyo.",
      attempt: nextAttempt(prevState),
    };
  }

  const { error } = await supabase
    .from("avisos")
    .update(parsed.data)
    .eq("id", id)
    .eq("user_id", user.id);

  if (error) {
    console.error("updatePost", error);
    return {
      error: "No pudimos guardar los cambios. Probá de nuevo en un momento.",
      values: valuesFromFormData(formData),
      attempt: nextAttempt(prevState),
    };
  }

  if (previous.imagen_url && previous.imagen_url !== parsed.data.imagen_url) {
    await deleteImageIfOwned(previous.imagen_url);
  }

  revalidatePosts();
  redirect(`/avisos/${previous.slug}?actualizado=1`);
}

/* -------------------------------------------------------------------------- */
/* Change status (pause / reactivate / close)                                 */
/* -------------------------------------------------------------------------- */

export async function changePostStatus(
  id: string,
  status: PostStatus,
): Promise<SimpleActionState> {
  const user = await requireUser("/mis-avisos");

  if (!isUuid(id)) {
    return { error: "El aviso no existe." };
  }

  const supabase = await createSupabaseServerClient();
  const { error, count } = await supabase
    .from("avisos")
    .update({ estado: status }, { count: "exact" })
    .eq("id", id)
    .eq("user_id", user.id);

  if (error) {
    console.error("changePostStatus", error);
    return { error: "No pudimos actualizar el aviso. Probá de nuevo en un momento." };
  }

  if (count === 0) {
    return { error: "Ese aviso no existe o no es tuyo." };
  }

  revalidatePosts();
  return { ok: true };
}

/* -------------------------------------------------------------------------- */
/* Reveal contact email                                                       */
/* -------------------------------------------------------------------------- */

/**
 * The contact email is never rendered in the detail page's HTML, so scrapers
 * don't harvest it; it's fetched on click instead. Public, no session needed:
 * RLS already hides paused or closed posts from anyone but the owner.
 */
export async function revealContactEmail(id: string): Promise<RevealEmailState> {
  if (!isUuid(id)) {
    return { error: "El aviso no existe." };
  }

  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("avisos")
    .select("contacto_email")
    .eq("id", id)
    .maybeSingle();

  if (error || !data) {
    return { error: "No pudimos traer el email. Probá de nuevo en un momento." };
  }

  return { email: data.contacto_email };
}

/* -------------------------------------------------------------------------- */
/* Delete                                                                     */
/* -------------------------------------------------------------------------- */

export async function deletePost(id: string): Promise<SimpleActionState> {
  const user = await requireUser("/mis-avisos");

  if (!isUuid(id)) {
    return { error: "El aviso no existe." };
  }

  const supabase = await createSupabaseServerClient();

  const { data: previous } = await supabase
    .from("avisos")
    .select("imagen_url")
    .eq("id", id)
    .eq("user_id", user.id)
    .maybeSingle();

  if (!previous) {
    return { error: "Ese aviso no existe o no es tuyo." };
  }

  const { error } = await supabase
    .from("avisos")
    .delete()
    .eq("id", id)
    .eq("user_id", user.id);

  if (error) {
    console.error("deletePost", error);
    return { error: "No pudimos eliminar el aviso. Probá de nuevo en un momento." };
  }

  await deleteImageIfOwned(previous.imagen_url);

  revalidatePosts();
  return { ok: true };
}
