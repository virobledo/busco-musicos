"use client";

import Image from "next/image";
import { useRef, useState, type ChangeEvent } from "react";

import { ImagePlus, LoaderCircle, Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

import { IMAGE_ACCEPT, IMAGE_MAX_BYTES } from "../constants";
import { validateImage } from "../image";
import { deletePostImage, uploadPostImage } from "../storage";

type Props = {
  /** Needed to build the `<user_id>/…` path the bucket's RLS requires. */
  userId: string;
  /** Already-saved URL, when editing a post. */
  defaultValue?: string | null;
  error?: string;
  /** Lets the form block submitting while a file is still uploading. */
  onUploadingChange?: (uploading: boolean) => void;
};

/**
 * Cover upload. The file goes straight from the browser to Storage and the
 * form only keeps the URL, in a hidden input named `imagen_url`.
 */
export function ImageUpload({
  userId,
  defaultValue,
  error,
  onUploadingChange,
}: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [url, setUrl] = useState(defaultValue ?? "");
  const [uploading, setUploading] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);

  function setUploadingState(value: boolean) {
    setUploading(value);
    onUploadingChange?.(value);
  }

  /**
   * URLs uploaded during this form session. Only these get deleted when
   * replacing or removing: the original image is cleaned up on the server
   * only once saving succeeds.
   */
  const sessionUploads = useRef<Set<string>>(new Set());

  async function cleanUpIfOrphan(previous: string) {
    if (previous && sessionUploads.current.has(previous)) {
      sessionUploads.current.delete(previous);
      await deletePostImage(previous);
    }
  }

  async function onSelect(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    // Reset the input so picking the same file again fires the change event.
    event.target.value = "";
    if (!file) return;

    const validation = validateImage(file);
    if (!validation.ok) {
      setLocalError(validation.error);
      return;
    }

    setLocalError(null);
    setUploadingState(true);

    try {
      const previous = url;
      const { publicUrl } = await uploadPostImage(file, userId);
      sessionUploads.current.add(publicUrl);
      setUrl(publicUrl);
      await cleanUpIfOrphan(previous);
    } catch (e) {
      setLocalError(
        e instanceof Error ? e.message : "No pudimos subir la imagen.",
      );
    } finally {
      setUploadingState(false);
    }
  }

  async function onRemove() {
    const previous = url;
    setUrl("");
    setLocalError(null);
    await cleanUpIfOrphan(previous);
  }

  const message = localError ?? error;

  return (
    <div className="space-y-2">
      <div className="flex items-baseline justify-between gap-3">
        <span className="text-sm font-medium text-ink">Imagen de portada</span>
        <span className="text-xs text-ink-soft">Opcional</span>
      </div>

      {/* The Server Action only sees this: the already-uploaded URL. */}
      <input type="hidden" name="imagen_url" value={url} />

      <input
        ref={inputRef}
        type="file"
        accept={IMAGE_ACCEPT}
        onChange={onSelect}
        className="sr-only"
        aria-label="Elegir imagen de portada"
      />

      {url ? (
        <div className="overflow-hidden rounded-xl border border-line bg-card">
          <div className="relative aspect-16/9 bg-surface">
            <Image
              src={url}
              alt="Vista previa de la portada del aviso"
              fill
              sizes="(min-width: 768px) 640px, 100vw"
              className="object-cover"
            />
            {uploading ? (
              <div className="absolute inset-0 grid place-items-center bg-ink/40 backdrop-blur-sm">
                <LoaderCircle
                  aria-hidden="true"
                  className="size-6 animate-spin text-white"
                />
              </div>
            ) : null}
          </div>
          <div className="flex items-center gap-2 border-t border-line p-3">
            <Button
              variant="outline"
              size="sm"
              disabled={uploading}
              onClick={() => inputRef.current?.click()}
            >
              <ImagePlus aria-hidden="true" className="size-4" />
              Cambiar
            </Button>
            <Button
              variant="danger"
              size="sm"
              disabled={uploading}
              onClick={onRemove}
            >
              <Trash2 aria-hidden="true" className="size-4" />
              Quitar
            </Button>
          </div>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={uploading}
          className={cn(
            "flex w-full flex-col items-center justify-center gap-2 rounded-xl border border-dashed",
            "bg-card px-6 py-10 text-center transition-colors duration-150",
            "hover:border-ink/25 hover:bg-surface disabled:opacity-60",
            message ? "border-danger" : "border-line",
          )}
        >
          {uploading ? (
            <LoaderCircle
              aria-hidden="true"
              className="size-5 animate-spin text-ink-soft"
            />
          ) : (
            <ImagePlus
              aria-hidden="true"
              className="size-5 text-ink-soft"
              strokeWidth={1.5}
            />
          )}
          <span className="text-sm font-medium text-ink">
            {uploading ? "Subiendo…" : "Subir una imagen"}
          </span>
          <span className="text-xs text-ink-soft">
            JPG, PNG o WebP · hasta {IMAGE_MAX_BYTES / (1024 * 1024)} MB
          </span>
        </button>
      )}

      {message ? (
        <p role="alert" className="text-xs font-medium text-danger">
          {message}
        </p>
      ) : null}
    </div>
  );
}
