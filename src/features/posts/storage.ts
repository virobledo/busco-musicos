"use client";

import { createSupabaseBrowserClient } from "@/lib/supabase/client";

import { IMAGE_BUCKET, IMAGE_EXTENSIONS } from "./constants";
import { pathFromPublicUrl, validateImage } from "./image";

/**
 * Uploading the cover image to Supabase Storage.
 *
 * It runs on the client on purpose: Server Actions have a 1 MB body limit by
 * default and we accept up to 5 MB here. The file travels straight from the
 * browser to Storage, and the form only receives the final URL.
 *
 * The path is always `<user_id>/<uuid>.<ext>`, which is what the bucket's RLS
 * policy requires (it compares the first path segment against `auth.uid()`).
 */

export type UploadResult = {
  /** Path inside the bucket: `<user_id>/<uuid>.<ext>`. */
  path: string;
  /** Public URL, which is what gets stored in `avisos.imagen_url`. */
  publicUrl: string;
};

export async function uploadPostImage(
  file: File,
  userId: string,
): Promise<UploadResult> {
  const validation = validateImage(file);
  if (!validation.ok) {
    throw new Error(validation.error);
  }

  const supabase = createSupabaseBrowserClient();
  const extension = IMAGE_EXTENSIONS[file.type] ?? "jpg";
  const path = `${userId}/${crypto.randomUUID()}.${extension}`;

  const { error } = await supabase.storage
    .from(IMAGE_BUCKET)
    .upload(path, file, {
      contentType: file.type,
      // The name is unique (uuid), so it can be cached aggressively.
      cacheControl: "31536000",
      upsert: false,
    });

  if (error) {
    throw new Error(`No pudimos subir la imagen: ${error.message}`);
  }

  const {
    data: { publicUrl },
  } = supabase.storage.from(IMAGE_BUCKET).getPublicUrl(path);

  return { path, publicUrl };
}

/**
 * Deletes an image from the bucket. Used when someone replaces or removes the
 * cover before saving, so no orphan files are left behind.
 *
 * Best-effort: if it fails (for example, because the file no longer exists)
 * there's no point breaking the publishing flow.
 */
export async function deletePostImage(urlOrPath: string): Promise<void> {
  const path = urlOrPath.startsWith("http")
    ? pathFromPublicUrl(urlOrPath)
    : urlOrPath;

  if (!path) return;

  const supabase = createSupabaseBrowserClient();
  await supabase.storage.from(IMAGE_BUCKET).remove([path]);
}
