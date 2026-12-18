import { z } from "zod";

// trim + lowercase before validating, so " Juan@Mail.com " passes.
export const emailSchema = z
  .string()
  .trim()
  .toLowerCase()
  .pipe(z.email("Ingresá un email válido."));

export const passwordSchema = z
  .string()
  .min(8, "La contraseña tiene que tener al menos 8 caracteres.")
  .max(72, "La contraseña no puede superar los 72 caracteres.");

export const credentialsSchema = z.object({
  email: emailSchema,
  password: passwordSchema,
});

export type Credentials = z.infer<typeof credentialsSchema>;

export const newPasswordSchema = z
  .object({
    password: passwordSchema,
    password_confirmacion: z.string(),
  })
  .refine((data) => data.password === data.password_confirmacion, {
    message: "Las contraseñas no coinciden.",
    path: ["password_confirmacion"],
  });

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
