"use client";

import Link from "next/link";
import { useActionState } from "react";

import { LoaderCircle } from "lucide-react";

import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Field, Input } from "@/components/ui/field";

import { requestPasswordReset } from "../actions";
import { initialAuthState, type AuthState } from "../state";

export function ForgotPasswordForm() {
  const [state, formAction, pending] = useActionState<AuthState, FormData>(
    requestPasswordReset,
    initialAuthState,
  );

  return (
    <form action={formAction} className="space-y-5">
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

      <Button type="submit" disabled={pending} className="w-full" size="lg">
        {pending ? (
          <>
            <LoaderCircle aria-hidden="true" className="size-4 animate-spin" />
            Enviando…
          </>
        ) : (
          "Mandarme el link"
        )}
      </Button>

      <p className="text-center text-sm text-ink-soft">
        ¿Te acordaste?{" "}
        <Link
          href="/login"
          className="font-medium text-ink underline underline-offset-4 hover:text-busco"
        >
          Volver a iniciar sesión
        </Link>
      </p>
    </form>
  );
}
