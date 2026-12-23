@AGENTS.md

# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

> The `@AGENTS.md` import above is the block `next dev` manages. Because `AGENTS.md`
> exists and hosts the markers, `next dev` upserts `AGENTS.md` and **skips**
> `CLAUDE.md` (see `node_modules/next/dist/server/lib/generate-agent-files.js:99`),
> so the content below is safe from being overwritten.

## Commands

| Comando         | Qué hace                                   |
| --------------- | ------------------------------------------ |
| `npm run dev`   | Dev server en http://localhost:3000        |
| `npm run build` | Build de producción (corre `tsc` también)  |
| `npm start`     | Sirve el build                             |
| `npm run lint`  | ESLint (flat config, `eslint.config.mjs`)  |

No hay suite de tests ni runner configurado. Para verificar cambios: `npm run build`
(hace typecheck) + `npm run lint` + probar en el navegador.

La app **no arranca** sin `.env.local` válido: `src/lib/env.ts` valida con Zod al
importarse y tira un error explícito si faltan las vars o si quedaron los valores
de ejemplo de `.env.example`. El setup completo de Supabase (migraciones, Auth,
bucket) está en `README.md`; el detalle del schema y de cada política de RLS, en
`supabase/README.md`.

## Idioma

Dos reglas, según quién lo lee:

- **Código en inglés**: identificadores, nombres de archivos y carpetas, comentarios.
  Una función que lista avisos se llama `listPosts`, no `listarAvisos`. El dominio
  "aviso" es `post` en el código.
- **Todo lo visible en castellano rioplatense** (voseo: "Probá", "Elegí"): textos
  de la UI, mensajes de error, metadata, **URLs** (`/avisos/nuevo`, `/mis-avisos`,
  `/registro`, `/auth/confirmar`) y sus search params (`?tipo=`, `?genero=`,
  `?publicado=1`). Las **carpetas** de rutas en `src/app/` sí van en inglés
  (`posts/new`, `posts/[id]/edit`, `my-posts`, `(auth)/signup`, `auth/confirm`):
  ver "URLs públicas vs. carpetas" abajo.
- **El schema de la DB sigue en castellano** y no se renombra desde el código:
  tabla `avisos`, columnas (`titulo`, `estado`, `genero_musical`…), valores de
  enums (`activo`, `busco_musico`…) y el bucket `avisos-imagenes`. Por eso las
  propiedades de `PostRow`, los `name` de los inputs del formulario y las keys de
  `postSchema` quedan en castellano: son nombres de columnas.
- Los tokens de color `busco` / `ofrezco` (CSS y `BadgeTone`) también quedan así:
  son nombres de marca del diseño.

## Preferencias de código

- No agregues comentarios obvios ni que repitan lo que hace el código.
- Comentá solo lógica no evidente o decisiones importantes.
- No borres ni reescribas comentarios existentes salvo que te lo pida.

## Arquitectura

### Next.js 16 · lo que cambió respecto de versiones previas

- **`src/proxy.ts` reemplaza a `middleware.ts`.** Exporta `default async function proxy(request)`
  y su `config.matcher`. El helper `src/lib/supabase/middleware.ts` conserva el
  nombre viejo: es lo que llama `proxy.ts`.
- **`params` y `searchParams` son `Promise`** y hay que `await`earlos. El patrón de
  la home: la page es sincrónica, pasa la promesa a un componente async y lo envuelve
  en `<Suspense>` para que el shell se streamee (`src/app/page.tsx:110`).
- **URLs públicas vs. carpetas.** Las carpetas de `src/app/` están en inglés pero
  las URLs que ve el usuario están en castellano. El mapeo vive en `ROUTES` de
  `next.config.ts`: `rewrites` sirve `/avisos/nuevo` desde `posts/new/`, y
  `redirects` manda `/posts/new` a `/avisos/nuevo` (una sola URL pública por
  página). En `<Link>`, `redirect()`, `redirectTo` y `PRIVATE_ROUTES` usá siempre
  la **URL en castellano**; el proxy corre antes de los rewrites y ve esa URL.
  Ruta nueva = carpeta en inglés + entrada en `ROUTES`.
- Antes de escribir código de framework, leé el doc correspondiente en
  `node_modules/next/dist/docs/01-app/` (está el App Router completo, incluido
  `01-getting-started/16-proxy.md`).

### Feature-first, no type-first

```
src/app/        → solo routing y composición. Cero lógica de negocio.
src/features/   → un módulo por dominio (posts, auth). Es donde vive la lógica.
src/components/ → ui/ (Button, Field, Card, Badge, Alert, EmptyState) · layout/ · icons/
src/lib/        → supabase/ (client · server · middleware) · env.ts · utils.ts
src/types/      → database.ts, tipos de la DB escritos a mano
```

Cada feature repite la misma estructura, y el contrato es estricto:

- **`queries.ts` lee** — funciones async llamadas desde Server Components. Tiran
  `Error` con mensaje en castellano si falla la DB (el mensaje lo puede ver el usuario).
- **`actions.ts` escribe** — `"use server"`. Un archivo con `"use server"` solo puede
  exportar funciones async, así que los tipos y constantes de estado viven aparte en
  **`state.ts`** (ver el comentario en `src/features/posts/state.ts:3`).
- **`schemas.ts`** — schemas de Zod + los conversores `xFromFormData` /
  `valuesFromFormData` / `errorsByField` + normalización de search params.
- **`constants.ts`** — taxonomías, límites y config del bucket.
- **`components/`** — componentes propios del dominio.

Sumar un dominio (p. ej. mensajería) = crear `src/features/messages/` con esos
archivos, sin tocar `posts/`. El plan de tablas/RLS para eso ya está esbozado en
`supabase/README.md`.

### Clientes de Supabase, uno por contexto

`src/lib/supabase/` — **nunca** compartir instancias entre requests:

| Archivo         | Para                                          | Notas                                                         |
| --------------- | --------------------------------------------- | ------------------------------------------------------------- |
| `server.ts`     | Server Components, Server Actions, Route Handlers | `createSupabaseServerClient()` es async (lee `cookies()`); una instancia por request |
| `client.ts`     | Client Components                             | Solo se usa para subir imágenes a Storage                     |
| `middleware.ts` | `src/proxy.ts`                                | `updateSession()`: refresca el token y reescribe las cookies   |
| `public.ts`     | `sitemap.ts`, imágenes OG                     | Anónimo y sin cookies: la ruta se puede cachear. Solo ve lo público (RLS) |

Siempre `auth.getUser()`, nunca `getSession()`: `getUser()` valida el token contra
el servidor de Auth en vez de confiar en la cookie.

### Autorización: RLS es la fuente de verdad

La autorización vive en Postgres, no en el código. El código agrega chequeos
redundantes; si algo se escapa, la base lo frena igual. Tres capas para las rutas
privadas (URLs `/avisos/nuevo`, `/mis-avisos`, `/avisos/[id]/editar`; carpetas
`posts/new`, `my-posts`, `posts/[id]/edit`):

1. `src/lib/supabase/middleware.ts` (`PRIVATE_ROUTES`) redirige al login con `?redirectTo=`.
2. `requireUser(redirectTo)` de `features/auth/queries.ts` vuelve a chequear en la página o action.
3. RLS tiene la última palabra.

Al tocar esto, mantené las tres alineadas. Reglas que importan:

- Las dos políticas de `SELECT` se combinan con **OR**: público ve `estado = 'activo'`,
  el dueño ve todo lo suyo. Por eso `listPosts` **necesita** su `.eq("estado", "activo")`
  explícito: sin él, un usuario logueado vería sus propios avisos pausados en el
  listado público (`src/features/posts/queries.ts:31`).
- Las escrituras llevan siempre `.eq("user_id", user.id)` además de RLS.
- El `id` a editar llega por `.bind()` desde el componente, **no** por el `FormData`,
  para que no se pueda reapuntar el update manipulando el HTML.
- Un trigger impide cambiar `user_id` y `created_at` en un `UPDATE`.
- Después de escribir, `revalidatePath` sobre `/`, `/my-posts` y `/posts/[id]`
  (helper `revalidatePosts`). Ojo: con rewrites, `revalidatePath` recibe la ruta
  **interna** (carpeta en inglés), no la URL pública; con `/mis-avisos` no
  invalidaría nada. Las actions de auth hacen `revalidatePath("/", "layout")`
  porque cambia el header.

### Imágenes: del navegador directo a Storage

El archivo **no pasa por la Server Action** (límite de body de 1 MB; acá se aceptan
hasta 5 MB). `features/posts/storage.ts` sube desde el cliente y al formulario le
llega solo la URL pública.

- La ruta es siempre `<user_id>/<uuid>.<ext>` — la política del bucket compara
  `storage.foldername(name)[1]` contra `auth.uid()`.
- Tipo y tamaño se validan en **tres** lugares: navegador (`image.ts`), bucket
  (`allowed_mime_types` / `file_size_limit`) y `CHECK` de la columna. Si cambiás un
  límite, cambialo en `features/posts/constants.ts` **y** en
  `supabase/migrations/20260915120100_storage_avisos_imagenes.sql`.
- Al reemplazar o borrar una imagen se limpia la anterior (best-effort). Los
  formularios abandonados dejan huérfanos — deuda conocida.

### Validación en doble capa

Los límites de `postSchema` (`features/posts/schemas.ts`) replican los `CHECK`
constraints de `public.avisos`. Si cambiás uno, cambiá el otro. Convenciones del
parseo de `FormData`: string vacío → `null` para los opcionales, y
`sanitizeSearchText` saca los caracteres que rompen la sintaxis `?or=` / `ilike`
de PostgREST antes de armar la query.

### Formularios

`useActionState` + Server Action. Cuando la validación falla, la action devuelve
`{ errors, values }`: `errors` pinta el mensaje al lado de cada input y `values`
repuebla los `defaultValue` para no perder lo tipeado. Las acciones que no son
formularios (pausar, cerrar, borrar) devuelven `SimpleActionState` (`{ ok }` o `{ error }`).

### Estilos

Tailwind v4 CSS-first: **no hay `tailwind.config.js`**. Los design tokens están en
`@theme` dentro de `src/app/globals.css` y se usan como utilidades normales
(`bg-surface`, `text-ink-soft`, `border-line`, `bg-busco-soft`). Los dos acentos del
dominio son `--color-busco` (verde, "busco músico") y `--color-ofrezco` (violeta,
"me ofrezco"); el mapeo tipo → tono vive en `features/posts/constants.ts`
(`POST_TYPE_TONE`). Para composición de clases, `cn()` de `lib/utils.ts`.
La tabla completa de tokens está en `README.md`.

### Tipos de la DB

`src/types/database.ts` está escrito **a mano** y refleja `supabase/migrations/`.
Si cambiás el schema, actualizalo (o regeneralo:
`npx supabase gen types typescript --project-id <ref> --schema public > src/types/database.ts`).

## Gotchas

- **Una página no se actualiza después de guardar.** `revalidatePath` recibió la URL
  pública (`/mis-avisos`) en vez de la ruta interna (`/my-posts`). Ver `ROUTES` en
  `next.config.ts`.
- **`"url" parameter is not allowed` en una imagen que sí se subió.** `next.config.ts`
  deriva `images.remotePatterns` de `NEXT_PUBLIC_SUPABASE_URL`, pero se evalúa una
  sola vez al arrancar: Next recarga `.env.local` en caliente y **no** vuelve a correr
  el config. Reiniciá `npm run dev`.
- **`Could not find the table 'public.avisos'`.** Faltan las migraciones (paso 2 del README).
- **Alias de imports:** `@/*` → `./src/*`.
- Deuda conocida (paginación por `offset` que corta en 24, taxonomías de texto libre
  donde `ilike` no matchea acentos, imágenes huérfanas):
  documentada al final de `README.md`.
