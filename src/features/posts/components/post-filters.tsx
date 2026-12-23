"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, useTransition } from "react";

import { LoaderCircle, Search, X } from "lucide-react";

import { Input, Select } from "@/components/ui/field";
import { cn } from "@/lib/utils";

import {
  INSTRUMENTS,
  LOCATION_GROUPS,
  MUSIC_GENRES,
  POST_TYPES,
} from "../constants";
import type { PostFilters as PostFiltersValues } from "../types";

type Props = {
  /** Current values, already normalized by the server. */
  values: PostFiltersValues;
  /** Posts actually rendered (capped by `POSTS_PER_PAGE`). */
  shown: number;
  /** Every post matching the filters. */
  total: number;
};

const DEBOUNCE_MS = 350;

/**
 * Public listing filters. The input `name`s are the search param keys, which
 * stay in Spanish because they are visible in the URL (`?tipo=`, `?genero=`…).
 */
export function PostFilters({ values, shown, total }: Props) {
  const router = useRouter();
  const formRef = useRef<HTMLFormElement>(null);
  const [isPending, startTransition] = useTransition();
  const [search, setSearch] = useState(values.q ?? "");

  const [syncedQ, setSyncedQ] = useState(values.q ?? "");
  if (syncedQ !== (values.q ?? "")) {
    setSyncedQ(values.q ?? "");
    setSearch(values.q ?? "");
  }

  const hasFilters = Boolean(
    values.type ||
      values.instrument ||
      values.genre ||
      values.location ||
      values.q,
  );

  /** Builds the URL with only the fields that have a value, and navigates. */
  function apply(form: HTMLFormElement | null) {
    if (!form) return;

    const params = new URLSearchParams();
    for (const [field, value] of new FormData(form).entries()) {
      const clean = String(value).trim();
      if (clean) params.set(field, clean);
    }

    const query = params.toString();
    startTransition(() => {
      router.push(query ? `/?${query}` : "/", { scroll: false });
    });
  }

  // Free text is applied with a debounce so we don't navigate on every keystroke.
  useEffect(() => {
    if (search === (values.q ?? "")) return;

    const id = setTimeout(() => apply(formRef.current), DEBOUNCE_MS);
    return () => clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search]);

  return (
    <form
      ref={formRef}
      action="/"
      method="get"
      onSubmit={(event) => {
        event.preventDefault();
        apply(event.currentTarget);
      }}
      className="rounded-xl border border-line bg-card p-4 shadow-card sm:p-5"
    >
      {/* --- Type: pill group --- */}
      <fieldset>
        <legend className="sr-only">Tipo de aviso</legend>
        <div className="flex flex-wrap gap-2">
          <TypeOption
            label="Todos"
            value=""
            checked={!values.type}
            onChange={() => apply(formRef.current)}
            disabled={isPending}
          />
          {POST_TYPES.map((type) => (
            <TypeOption
              key={type.value}
              label={type.label}
              value={type.value}
              tone={type.tone}
              checked={values.type === type.value}
              onChange={() => apply(formRef.current)}
              disabled={isPending}
            />
          ))}
        </div>
      </fieldset>

      {/* --- Remaining filters --- */}
      <div className="mt-4 grid gap-3 sm:grid-cols-3">
        <div className="relative sm:col-span-3">
          <Search
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-ink-soft"
            strokeWidth={1.75}
          />
          <Input
            name="q"
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Buscar por título o descripción…"
            aria-label="Buscar avisos"
            className="pl-10"
          />
        </div>

        <Select
          key={`instrumento-${values.instrument ?? ""}`}
          name="instrumento"
          defaultValue={values.instrument ?? ""}
          aria-label="Filtrar por instrumento"
          onChange={() => apply(formRef.current)}
        >
          <option value="">Todos los instrumentos</option>
          {INSTRUMENTS.map((instrument) => (
            <option key={instrument} value={instrument}>
              {instrument}
            </option>
          ))}
          {/* If the filter comes from a post with a free-text instrument, add it. */}
          {values.instrument &&
          !INSTRUMENTS.some(
            (i) => i.toLowerCase() === values.instrument?.toLowerCase(),
          ) ? (
            <option value={values.instrument}>{values.instrument}</option>
          ) : null}
        </Select>

        <Select
          key={`genero-${values.genre ?? ""}`}
          name="genero"
          defaultValue={values.genre ?? ""}
          aria-label="Filtrar por género musical"
          onChange={() => apply(formRef.current)}
        >
          <option value="">Todos los géneros</option>
          {MUSIC_GENRES.map((genre) => (
            <option key={genre} value={genre}>
              {genre}
            </option>
          ))}
          {values.genre &&
          !MUSIC_GENRES.some(
            (g) => g.toLowerCase() === values.genre?.toLowerCase(),
          ) ? (
            <option value={values.genre}>{values.genre}</option>
          ) : null}
        </Select>

        <Select
          key={`ubicacion-${values.location ?? ""}`}
          name="ubicacion"
          defaultValue={values.location ?? ""}
          aria-label="Filtrar por ubicación"
          onChange={() => apply(formRef.current)}
        >
          <option value="">Todas las ubicaciones</option>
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
      </div>

      {/* --- Footer: counter + clear + submit for no-JS --- */}
      <div className="mt-4 flex items-center justify-between gap-4 border-t border-line pt-4">
        <p className="flex items-center gap-2 text-sm text-ink-soft">
          {isPending ? (
            <LoaderCircle aria-hidden="true" className="size-3.5 animate-spin" />
          ) : null}
          <span>
            {shown < total ? `Mostrando ${shown} de ` : null}
            {total} {total === 1 ? "aviso" : "avisos"}
          </span>
        </p>

        <div className="flex items-center gap-3">
          {hasFilters ? (
            <button
              type="button"
              onClick={() =>
                startTransition(() => router.push("/", { scroll: false }))
              }
              className="inline-flex items-center gap-1.5 text-sm font-medium text-ink-soft transition-colors hover:text-ink"
            >
              <X aria-hidden="true" className="size-3.5" />
              Limpiar filtros
            </button>
          ) : null}

          {/* Visible only without JS: changes are already applied on the fly. */}
          <noscript>
            <button
              type="submit"
              className="rounded-xl bg-ink px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-ink/90"
            >
              Aplicar
            </button>
          </noscript>
        </div>
      </div>
    </form>
  );
}

/* -------------------------------------------------------------------------- */

function TypeOption({
  label,
  value,
  tone,
  checked,
  onChange,
  disabled
}: {
  label: string;
  value: string;
  tone?: "busco" | "ofrezco";
  checked: boolean;
  onChange: () => void;
  disabled?: boolean;
}) {
  const active =
    tone === "busco"
      ? "border-busco bg-busco-soft text-busco"
      : tone === "ofrezco"
        ? "border-ofrezco bg-ofrezco-soft text-ofrezco"
        : "border-ink bg-ink text-white";

  return (
    <label
      className={cn(
        "cursor-pointer rounded-full border px-4 py-2 text-sm font-medium",
        "transition-colors duration-150 select-none",
        "has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ink",
        checked
          ? active
          : "border-line bg-card text-ink-soft hover:border-ink/20 hover:text-ink",
      )}
    >
      <input
        type="radio"
        name="tipo"
        value={value}
        checked={checked}
        onChange={!disabled ? onChange : undefined}
        className="sr-only"
      />
      {label}
    </label>
  );
}
