"use client";

import Link from "next/link";
import { Fragment, useActionState, useState, type FormEvent } from "react";

import { LoaderCircle, Music2, Tag } from "lucide-react";

import { Alert } from "@/components/ui/alert";
import { Button, buttonStyles } from "@/components/ui/button";
import { Combobox } from "@/components/ui/combobox";
import { Field, Input, Select, Textarea } from "@/components/ui/field";
import { cn } from "@/lib/utils";

import { createPost, updatePost } from "../actions";
import { initialPostFormState, type PostFormState } from "../state";
import {
  INSTRUMENTS,
  LOCATION_GROUPS,
  LOCATIONS,
  MUSIC_GENRES,
  POST_STATUS_HELP,
  POST_STATUS_LABEL,
  POST_TYPES,
} from "../constants";
import {
  errorsByField,
  postFromFormData,
  postSchema,
  type PostFormValues,
} from "../schemas";
import type { Post, PostStatus } from "../types";
import { ImageUpload } from "./image-upload";

type Props = {
  userId: string;
  /** Used to prefill the contact email when creating. */
  userEmail?: string;
  /** Present only in edit mode. */
  post?: Post;
};

const STATUSES: PostStatus[] = ["activo", "pausado", "cerrado"];

type FormControl = HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement;

/** Focuses the first invalid control in DOM order and scrolls its label into view. */
function focusFirstError(form: HTMLFormElement, errors: Record<string, string>) {
  const target = Array.from(form.elements).find(
    (element): element is FormControl =>
      (element instanceof HTMLInputElement ||
        element instanceof HTMLSelectElement ||
        element instanceof HTMLTextAreaElement) &&
      element.type !== "hidden" &&
      element.name in errors,
  );
  if (!target) return;

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  target.focus({ preventScroll: true });
  (target.labels?.[0] ?? target).scrollIntoView({
    behavior: reduceMotion ? "auto" : "smooth",
    block: "center",
  });
}

function initialValues(post?: Post, userEmail?: string): PostFormValues {
  return {
    tipo: post?.tipo ?? "",
    titulo: post?.titulo ?? "",
    descripcion: post?.descripcion ?? "",
    instrumento: post?.instrumento ?? "",
    genero_musical: post?.genero_musical ?? "",
    ubicacion: post?.ubicacion ?? "",
    ciudad_barrio: post?.ciudad_barrio ?? "",
    imagen_url: post?.imagen_url ?? "",
    youtube_url: post?.youtube_url ?? "",
    instagram_url: post?.instagram_url ?? "",
    otra_red_url: post?.otra_red_url ?? "",
    contacto_nombre: post?.contacto_nombre ?? "",
    contacto_email: post?.contacto_email ?? userEmail ?? "",
    contacto_telefono: post?.contacto_telefono ?? "",
    estado: post?.estado ?? "activo",
  };
}

export function PostForm({ userId, userEmail, post }: Props) {
  const editing = Boolean(post);

  const action = editing ? updatePost.bind(null, post!.id) : createPost;

  const [state, formAction, pending] = useActionState<PostFormState, FormData>(
    action,
    initialPostFormState,
  );

  // If the submit failed, repopulate with what was typed; otherwise with the original post.
  const base = initialValues(post, userEmail);
  const v = (field: keyof PostFormValues) =>
    state.values?.[field] ?? base[field];

  // Client validation runs the same `postSchema` as the server before sending;
  // the server's errors replace these whenever a response comes back.
  const [errors, setErrors] = useState<Record<string, string>>(
    state.errors ?? {},
  );
  const [syncedState, setSyncedState] = useState(state);
  if (syncedState !== state) {
    setSyncedState(state);
    setErrors(state.errors ?? {});
  }
  const err = (field: string) => errors[field];
  const errorCount = Object.keys(errors).length;

  const [imageUploading, setImageUploading] = useState(false);

  function clearError(field: string) {
    setErrors((current) => {
      if (!(field in current)) return current;
      const next = { ...current };
      delete next[field];
      return next;
    });
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    if (imageUploading) {
      event.preventDefault();
      return;
    }

    const form = event.currentTarget;
    const parsed = postSchema.safeParse(postFromFormData(new FormData(form)));
    if (parsed.success) return;

    event.preventDefault();
    const fieldErrors = errorsByField(parsed.error);
    setErrors(fieldErrors);
    focusFirstError(form, fieldErrors);
  }

  // Posts created before the closed list have free-text locations ("Villa Crespo, CABA").
  const currentLocation = v("ubicacion");
  const legacyLocation =
    currentLocation && !(LOCATIONS as readonly string[]).includes(currentLocation)
      ? currentLocation
      : null;

  return (
    <form
      action={formAction}
      onSubmit={handleSubmit}
      onChange={(event) => {
        const target = event.target as EventTarget;
        if ("name" in target && typeof target.name === "string" && target.name) {
          clearError(target.name);
        }
      }}
      noValidate
      className="space-y-10"
    >
      <Fragment key={state.attempt ?? 0}>
        {state.error ? <Alert tone="error">{state.error}</Alert> : null}
        {errorCount > 0 ? (
          <Alert tone="error">
            {errorCount === 1
              ? "Revisá el campo marcado en rojo."
              : `Revisá los ${errorCount} campos marcados en rojo.`}
          </Alert>
        ) : null}

        {/* ---------------------------------------------------------------- */}
        <Section
          title="¿Qué estás buscando?"
          description="Esto define el color y el filtro con el que va a aparecer tu aviso."
        >
          <fieldset>
            <legend className="sr-only">Tipo de aviso</legend>
            <div className="grid gap-3 sm:grid-cols-2">
              {POST_TYPES.map((type) => (
                <label
                  key={type.value}
                  className={cn(
                    "cursor-pointer rounded-xl border bg-card p-4 transition-colors duration-150",
                    "has-checked:border-transparent has-checked:ring-2",
                    "has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ink",
                    type.tone === "busco"
                      ? "has-checked:bg-busco-soft has-checked:ring-busco"
                      : "has-checked:bg-ofrezco-soft has-checked:ring-ofrezco",
                    err("tipo") ? "border-danger" : "border-line",
                  )}
                >
                  <input
                    type="radio"
                    name="tipo"
                    value={type.value}
                    defaultChecked={v("tipo") === type.value}
                    className="sr-only"
                    required
                  />
                  <span
                    className={cn(
                      "block text-sm font-semibold",
                      type.tone === "busco" ? "text-busco" : "text-ofrezco",
                    )}
                  >
                    {type.label}
                  </span>
                  <span className="mt-1 block text-sm text-ink-soft">
                    {type.description}
                  </span>
                </label>
              ))}
            </div>
            {err("tipo") ? (
              <p role="alert" className="mt-2 text-xs font-medium text-danger">
                {err("tipo")}
              </p>
            ) : null}
          </fieldset>
        </Section>

        {/* ---------------------------------------------------------------- */}
        <Section
          title="El aviso"
          description="Cuanto más concreto, mejores respuestas vas a recibir."
        >
          <Field htmlFor="titulo" label="Título" error={err("titulo")}>
            <Input
              id="titulo"
              name="titulo"
              defaultValue={v("titulo")}
              maxLength={120}
              required
              invalid={Boolean(err("titulo"))}
              placeholder="Ej: Buscamos baterista para power trio de rock"
            />
          </Field>

          <Field
            htmlFor="descripcion"
            label="Descripción"
            error={err("descripcion")}
            hint="Contá el proyecto, la frecuencia de ensayo, el nivel que buscás y las influencias."
          >
            <Textarea
              id="descripcion"
              name="descripcion"
              defaultValue={v("descripcion")}
              maxLength={5000}
              required
              rows={7}
              invalid={Boolean(err("descripcion"))}
            />
          </Field>

          <div className="grid gap-5 sm:grid-cols-2">
            <Field
              htmlFor="instrumento"
              label="Instrumento"
              error={err("instrumento")}
              hint="Elegí uno de la lista o escribí el tuyo."
            >
              <Combobox
                id="instrumento"
                name="instrumento"
                options={INSTRUMENTS}
                icon={Music2}
                defaultValue={v("instrumento")}
                maxLength={60}
                required
                invalid={Boolean(err("instrumento"))}
                onSelect={() => clearError("instrumento")}
                placeholder="Ej: Batería"
              />
            </Field>

            <Field
              htmlFor="genero_musical"
              label="Género musical"
              error={err("genero_musical")}
              hint="Elegí uno de la lista o escribí el tuyo."
            >
              <Combobox
                id="genero_musical"
                name="genero_musical"
                options={MUSIC_GENRES}
                icon={Tag}
                defaultValue={v("genero_musical")}
                maxLength={60}
                required
                invalid={Boolean(err("genero_musical"))}
                onSelect={() => clearError("genero_musical")}
                placeholder="Ej: Rock"
              />
            </Field>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <Field
              htmlFor="ubicacion"
              label="Ubicación"
              error={err("ubicacion")}
              hint={
                legacyLocation
                  ? `Antes decía "${legacyLocation}". Elegí la zona que corresponda.`
                  : "Provincia, o zona si es en Buenos Aires."
              }
            >
              <Select
                id="ubicacion"
                name="ubicacion"
                defaultValue={legacyLocation ? "" : v("ubicacion")}
                required
                invalid={Boolean(err("ubicacion"))}
              >
                <option value="">Elegí una ubicación</option>
                {LOCATION_GROUPS.map((group) => (
                  <optgroup key={group.label} label={group.label}>
                    {group.options.map((location) => (
                      <option key={location} value={location}>
                        {location}
                      </option>
                    ))}
                  </optgroup>
                ))}
              </Select>
            </Field>

            <Field
              htmlFor="ciudad_barrio"
              label="Ciudad/Barrio"
              optional
              error={err("ciudad_barrio")}
              hint="Para que se ubiquen mejor."
            >
              <Input
                id="ciudad_barrio"
                name="ciudad_barrio"
                defaultValue={v("ciudad_barrio")}
                maxLength={80}
                invalid={Boolean(err("ciudad_barrio"))}
                placeholder="Ej: Villa Crespo"
              />
            </Field>
          </div>

          <ImageUpload
            userId={userId}
            defaultValue={v("imagen_url")}
            error={err("imagen_url")}
            onUploadingChange={setImageUploading}
          />
        </Section>

        {/* ---------------------------------------------------------------- */}
        <Section
          title="Links"
          description="Sumá material para que se entienda de qué va el proyecto."
        >
          <div className="grid gap-5 sm:grid-cols-2">
            <Field
              htmlFor="youtube_url"
              label="YouTube"
              optional
              error={err("youtube_url")}
            >
              <Input
                id="youtube_url"
                name="youtube_url"
                type="url"
                inputMode="url"
                defaultValue={v("youtube_url")}
                invalid={Boolean(err("youtube_url"))}
                placeholder="https://youtube.com/…"
              />
            </Field>

            <Field
              htmlFor="instagram_url"
              label="Instagram"
              optional
              error={err("instagram_url")}
            >
              <Input
                id="instagram_url"
                name="instagram_url"
                type="url"
                inputMode="url"
                defaultValue={v("instagram_url")}
                invalid={Boolean(err("instagram_url"))}
                placeholder="https://instagram.com/…"
              />
            </Field>
          </div>

          <Field
            htmlFor="otra_red_url"
            label="Otro link"
            optional
            error={err("otra_red_url")}
            hint="Spotify, Bandcamp, SoundCloud, TikTok, un drive con demos…"
          >
            <Input
              id="otra_red_url"
              name="otra_red_url"
              type="url"
              inputMode="url"
              defaultValue={v("otra_red_url")}
              invalid={Boolean(err("otra_red_url"))}
              placeholder="https://…"
            />
          </Field>
        </Section>

        {/* ---------------------------------------------------------------- */}
        <Section
          title="Contacto"
          description="Estos datos se muestran públicos en el aviso."
        >
          <div className="grid gap-5 sm:grid-cols-2">
            <Field
              htmlFor="contacto_nombre"
              label="Nombre"
              error={err("contacto_nombre")}
            >
              <Input
                id="contacto_nombre"
                name="contacto_nombre"
                defaultValue={v("contacto_nombre")}
                maxLength={80}
                required
                invalid={Boolean(err("contacto_nombre"))}
                placeholder="Ej: Martín"
              />
            </Field>

            <Field
              htmlFor="contacto_email"
              label="Email"
              error={err("contacto_email")}
            >
              <Input
                id="contacto_email"
                name="contacto_email"
                type="email"
                defaultValue={v("contacto_email")}
                required
                invalid={Boolean(err("contacto_email"))}
                placeholder="tu@email.com"
              />
            </Field>
          </div>

          <Field
            htmlFor="contacto_telefono"
            label="Teléfono o WhatsApp"
            optional
            error={err("contacto_telefono")}
          >
            <Input
              id="contacto_telefono"
              name="contacto_telefono"
              type="tel"
              inputMode="tel"
              defaultValue={v("contacto_telefono")}
              maxLength={30}
              invalid={Boolean(err("contacto_telefono"))}
              placeholder="+54 9 11 5555 5555"
            />
          </Field>
        </Section>

        {/* ---------------------------------------------------------------- */}
        {editing ? (
          <Section
            title="Estado"
            description="Podés pausarlo mientras resolvés, o cerrarlo cuando ya no lo necesites."
          >
            <Field htmlFor="estado" label="Estado del aviso" error={err("estado")}>
              <Select
                id="estado"
                name="estado"
                defaultValue={v("estado")}
                invalid={Boolean(err("estado"))}
              >
                {STATUSES.map((status) => (
                  <option key={status} value={status}>
                    {POST_STATUS_LABEL[status]} — {POST_STATUS_HELP[status]}
                  </option>
                ))}
              </Select>
            </Field>
          </Section>
        ) : (
          <input type="hidden" name="estado" value="activo" />
        )}

        {/* ---------------------------------------------------------------- */}
        <div className="flex flex-col-reverse items-stretch gap-3 border-t border-line pt-6 sm:flex-row sm:items-center sm:justify-end">
          <Link
            href={editing ? `/avisos/${post!.slug}` : "/"}
            className={buttonStyles({ variant: "outline" })}
          >
            Cancelar
          </Link>
          <Button type="submit" size="lg" disabled={pending || imageUploading}>
            {imageUploading ? (
              <>
                <LoaderCircle aria-hidden="true" className="size-4 animate-spin" />
                Esperá que termine la imagen…
              </>
            ) : pending ? (
              <>
                <LoaderCircle aria-hidden="true" className="size-4 animate-spin" />
                Guardando…
              </>
            ) : editing ? (
              "Guardar cambios"
            ) : (
              "Publicar aviso"
            )}
          </Button>
        </div>
      </Fragment>
    </form>
  );
}

/* -------------------------------------------------------------------------- */

function Section({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children: React.ReactNode;
}) {
  return (
    <section className="grid gap-6 md:grid-cols-[minmax(0,14rem)_minmax(0,1fr)] md:gap-10">
      <div>
        <h2 className="text-base font-semibold text-ink">{title}</h2>
        <p className="mt-1.5 text-sm leading-relaxed text-ink-soft">
          {description}
        </p>
      </div>
      <div className="space-y-5">{children}</div>
    </section>
  );
}
