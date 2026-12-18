"use client";

import Link from "next/link";
import { useActionState } from "react";

import { LoaderCircle } from "lucide-react";

import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Field, Input } from "@/components/ui/field";

import { signIn, signUp } from "../actions";
import { initialAuthState, type AuthState } from "../state";

type Mode = "login" | "signup";

const COPY = {
  login: {
    submit: "Entrar",
    submitting: "Entrando…",
    footer: "¿No tenés cuenta?",
    footerLink: "Creá una",
    footerHref: "/registro",
  },
  signup: {
    submit: "Crear cuenta",
    submitting: "Creando cuenta…",
    footer: "¿Ya tenés cuenta?",
    footerLink: "Iniciá sesión",
    footerHref: "/login",
  },
} as const;

export function AuthForm({
  mode,
  redirectTo,
}: {
  mode: Mode;
  redirectTo?: string;
}) {
  const action = mode === "login" ? signIn : signUp;
  const [state, formAction, pending] = useActionState<AuthState, FormData>(
    action,
    initialAuthState,
  );
  const copy = COPY[mode];

  return (
    <form action={formAction} className="space-y-5">
      {redirectTo ? (
        <input type="hidden" name="redirectTo" value={redirectTo} />
      ) : null}

      {state.error ? <Alert tone="error">{state.error}</Alert> : null}
      {state.notice ? <Alert tone="success">{state.notice}</Alert> : null}

      <Field htmlFor="email" label="Email">
        <Input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          required
          defaultValue={state.email}
          placeholder="tu@email.com"
          invalid={Boolean(state.error)}
        />
      </Field>

      <Field
        htmlFor="password"
        label="Contraseña"
        hint={mode === "signup" ? "Mínimo 8 caracteres." : undefined}
      >
        <Input
          id="password"
          name="password"
          type="password"
          autoComplete={mode === "login" ? "current-password" : "new-password"}
          required
          minLength={8}
          placeholder="••••••••"
        />
      </Field>

      {mode === "login" ? (
        <p className="-mt-2 text-right text-sm">
          <Link
            href="/recuperar"
            className="font-medium text-ink-soft underline-offset-4 hover:text-ink hover:underline"
          >
            ¿Te olvidaste la contraseña?
          </Link>
        </p>
      ) : null}

      {mode === "signup" ? (
        <Field htmlFor="password_confirmacion" label="Repetir contraseña">
          <Input
            id="password_confirmacion"
            name="password_confirmacion"
            type="password"
            autoComplete="new-password"
            required
            minLength={8}
            placeholder="••••••••"
          />
        </Field>
      ) : null}

      <Button type="submit" disabled={pending} className="w-full" size="lg">
        {pending ? (
          <>
            <LoaderCircle aria-hidden="true" className="size-4 animate-spin" />
            {copy.submitting}
          </>
        ) : (
          copy.submit
        )}
      </Button>

      <p className="text-center text-sm text-ink-soft">
        {copy.footer}{" "}
        <Link
          href={copy.footerHref}
          className="font-medium text-ink underline underline-offset-4 hover:text-busco"
        >
          {copy.footerLink}
        </Link>
      </p>
    </form>
  );
}
