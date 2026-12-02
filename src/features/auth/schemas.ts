import { z } from "zod";

export const credentialsSchema = z.object({
  // trim + lowercase before validating, so " Juan@Mail.com " passes.
  email: z
    .string()
    .trim()
    .toLowerCase()
    .pipe(z.email("Ingresá un email válido.")),
  password: z
    .string()
    .min(8, "La contraseña tiene que tener al menos 8 caracteres.")
    .max(72, "La contraseña no puede superar los 72 caracteres."),
});

export type Credentials = z.infer<typeof credentialsSchema>;

/**
 * Only internal paths are accepted as a post-login destination.
 * Prevents open redirects like `/login?redirectTo=https://malicioso.com`.
 */
export function safeInternalPath(value: unknown, fallback = "/mis-avisos") {
  if (typeof value !== "string") return fallback;
  if (!value.startsWith("/")) return fallback;
  if (value.startsWith("//")) return fallback;
  return value;
}
