import { z } from "zod";

/**
 * Environment variable validation.
 *
 * The `NEXT_PUBLIC_*` vars are referenced literally on purpose: Next replaces
 * them at build time, and that only works with direct access to
 * `process.env.NEXT_PUBLIC_X` (not `process.env[key]`).
 */
const envSchema = z.object({
  NEXT_PUBLIC_SUPABASE_URL: z.url(
    "NEXT_PUBLIC_SUPABASE_URL tiene que ser una URL válida (https://xxx.supabase.co).",
  ),
  NEXT_PUBLIC_SUPABASE_ANON_KEY: z
    .string()
    .min(1, "Falta NEXT_PUBLIC_SUPABASE_ANON_KEY."),
  NEXT_PUBLIC_SITE_URL: z.url().default("http://localhost:3000"),
});

const parsed = envSchema.safeParse({
  NEXT_PUBLIC_SUPABASE_URL: process.env.NEXT_PUBLIC_SUPABASE_URL,
  NEXT_PUBLIC_SUPABASE_ANON_KEY: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
  NEXT_PUBLIC_SITE_URL: process.env.NEXT_PUBLIC_SITE_URL,
});

const HELP =
  "Copiá `.env.example` a `.env.local` y completá los valores con los de tu " +
  "proyecto: Supabase → Project Settings → API.";

if (!parsed.success) {
  const details = parsed.error.issues
    .map((issue) => `  · ${issue.path.join(".")}: ${issue.message}`)
    .join("\n");

  throw new Error(`Configuración de entorno inválida.\n${details}\n\n${HELP}`);
}

// The example values pass format validation but don't point at any real
// project: better to fail here than with an opaque network error.
if (
  parsed.data.NEXT_PUBLIC_SUPABASE_URL.includes("tu-proyecto") ||
  parsed.data.NEXT_PUBLIC_SUPABASE_ANON_KEY.startsWith("tu-anon-key")
) {
  throw new Error(
    `Las variables de Supabase todavía tienen los valores de ejemplo.\n\n${HELP}`,
  );
}

export const env = parsed.data;
