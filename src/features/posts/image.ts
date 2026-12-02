/**
 * Isomorphic image helpers (they work on client and server).
 * The part that talks to Storage from the browser lives in `storage.ts`.
 */

import {
  IMAGE_ALLOWED_TYPES,
  IMAGE_BUCKET,
  IMAGE_MAX_BYTES,
} from "./constants";

const MB = 1024 * 1024;

export type ImageValidation = { ok: true } | { ok: false; error: string };

/** Validates type and size before spending bandwidth on the upload. */
export function validateImage(file: File): ImageValidation {
  if (!IMAGE_ALLOWED_TYPES.includes(file.type as never)) {
    return {
      ok: false,
      error: "Formato no permitido. Subí un archivo JPG, PNG o WebP.",
    };
  }

  if (file.size === 0) {
    return { ok: false, error: "El archivo está vacío." };
  }

  if (file.size > IMAGE_MAX_BYTES) {
    const sizeMb = (file.size / MB).toFixed(1);
    return {
      ok: false,
      error: `La imagen pesa ${sizeMb} MB y el máximo es ${IMAGE_MAX_BYTES / MB} MB.`,
    };
  }

  return { ok: true };
}

const PUBLIC_MARKER = `/storage/v1/object/public/${IMAGE_BUCKET}/`;

/**
 * Bucket-internal path from a public URL.
 * Returns `null` if the URL doesn't point at our bucket (for example, if
 * someone pasted a link to another domain by hand).
 */
export function pathFromPublicUrl(url: string): string | null {
  const index = url.indexOf(PUBLIC_MARKER);
  if (index === -1) return null;

  const path = decodeURIComponent(url.slice(index + PUBLIC_MARKER.length));
  return path.length > 0 ? path : null;
}

/** `true` if the URL is an image hosted in our own bucket. */
export function isOwnImage(url: string | null): boolean {
  return url !== null && pathFromPublicUrl(url) !== null;
}
