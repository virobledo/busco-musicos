"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { env } from "@/lib/env";
import { createSupabaseServerClient } from "@/lib/supabase/server";

import {
  credentialsSchema,
  emailSchema,
  newPasswordSchema,
  safeInternalPath,
} from "./schemas";
import type { AuthState } from "./state";

/** Translates Supabase Auth errors into user-facing messages in Spanish. */
function errorMessage(code: string | undefined, fallback: string) {
  switch (code) {
    case "invalid_credentials":
      return "Email o contraseña incorrectos.";
    case "email_not_confirmed":
      return "Todavía no confirmaste tu email. Revisá tu casilla.";
    case "user_already_exists":
    case "email_exists":
      return "Ya existe una cuenta con ese email. Probá iniciar sesión.";
    case "weak_password":
      return "La contraseña es demasiado débil. Usá al menos 8 caracteres.";
    case "over_email_send_rate_limit":
    case "over_request_rate_limit":
      return "Demasiados intentos. Esperá un momento y volvé a probar.";
    case "signup_disabled":
      return "El registro está deshabilitado en este momento.";
    case "same_password":
      return "La nueva contraseña tiene que ser distinta de la anterior.";
    default:
      return fallback;
  }
}

/* -------------------------------------------------------------------------- */
/* Sign in                                                                    */
/* -------------------------------------------------------------------------- */

export async function signIn(
  _prevState: AuthState,
  formData: FormData,
): Promise<AuthState> {
  const email = String(formData.get("email") ?? "");
  const parsed = credentialsSchema.safeParse({
    email,
    password: formData.get("password"),
  });

  if (!parsed.success) {
    return {
      error: parsed.error.issues[0]?.message ?? "Revisá los datos ingresados.",
      email,
    };
  }

  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.auth.signInWithPassword(parsed.data);

  if (error) {
    return {
      error: errorMessage(error.code, "No pudimos iniciar sesión."),
      email,
    };
  }

  const destination = safeInternalPath(formData.get("redirectTo"));
  revalidatePath("/", "layout");
  redirect(destination);
}

/* -------------------------------------------------------------------------- */
/* Sign up                                                                    */
/* -------------------------------------------------------------------------- */

export async function signUp(
  _prevState: AuthState,
  formData: FormData,
): Promise<AuthState> {
  const email = String(formData.get("email") ?? "");
  const parsed = credentialsSchema.safeParse({
    email,
    password: formData.get("password"),
  });

  if (!parsed.success) {
    return {
      error: parsed.error.issues[0]?.message ?? "Revisá los datos ingresados.",
      email,
    };
  }

  if (formData.get("password") !== formData.get("password_confirmacion")) {
    return { error: "Las contraseñas no coinciden.", email };
  }

  const destination = safeInternalPath(formData.get("redirectTo"));
  const supabase = await createSupabaseServerClient();

  const { data, error } = await supabase.auth.signUp({
    ...parsed.data,
    options: {
      emailRedirectTo: `${env.NEXT_PUBLIC_SITE_URL}/auth/confirmar?next=${encodeURIComponent(destination)}`,
    },
  });

  if (error) {
    return {
      error: errorMessage(error.code, "No pudimos crear la cuenta."),
      email,
    };
  }

  // If the project has "Confirm email" on, `signUp` returns no session:
  // we have to wait for the person to click the link in the email.
  if (!data.session) {
    return {
      notice:
        "Te mandamos un mail para confirmar la cuenta. Abrilo y volvé para iniciar sesión.",
      email,
    };
  }

  revalidatePath("/", "layout");
  redirect(destination);
}

/* -------------------------------------------------------------------------- */
/* Password reset                                                             */
/* -------------------------------------------------------------------------- */

const RATE_LIMIT_CODES = new Set([
  "over_email_send_rate_limit",
  "over_request_rate_limit",
]);

/**
 * Always answers with the same notice, whether the account exists or not, so
 * the form can't be used to find out which emails are registered.
 */
export async function requestPasswordReset(
  _prevState: AuthState,
  formData: FormData,
): Promise<AuthState> {
  const email = String(formData.get("email") ?? "");
  const parsed = emailSchema.safeParse(email);

  if (!parsed.success) {
    return {
      error: parsed.error.issues[0]?.message ?? "Revisá el email ingresado.",
      email,
    };
  }

  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.auth.resetPasswordForEmail(parsed.data, {
    redirectTo: `${env.NEXT_PUBLIC_SITE_URL}/auth/confirmar?next=${encodeURIComponent("/nueva-contrasena")}`,
  });

  if (error && error.code && RATE_LIMIT_CODES.has(error.code)) {
    return { error: errorMessage(error.code, ""), email };
  }

  return {
    notice:
      "Si hay una cuenta con ese email, te mandamos un link para elegir una contraseña nueva. Revisá tu casilla (y el spam).",
    email,
  };
}

/** Runs with the recovery session `/auth/confirmar` created from the email link. */
export async function updatePassword(
  _prevState: AuthState,
  formData: FormData,
): Promise<AuthState> {
  const parsed = newPasswordSchema.safeParse({
    password: formData.get("password"),
    password_confirmacion: formData.get("password_confirmacion"),
  });

  if (!parsed.success) {
    return {
      error: parsed.error.issues[0]?.message ?? "Revisá los datos ingresados.",
    };
  }

  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.auth.updateUser({
    password: parsed.data.password,
  });

  if (error) {
    return {
      error: errorMessage(error.code, "No pudimos cambiar la contraseña."),
    };
  }

  revalidatePath("/", "layout");
  redirect("/mis-avisos");
}

/* -------------------------------------------------------------------------- */
/* Sign out                                                                   */
/* -------------------------------------------------------------------------- */

export async function signOut() {
  const supabase = await createSupabaseServerClient();
  await supabase.auth.signOut();
  revalidatePath("/", "layout");
  redirect("/");
}
