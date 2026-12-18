"use client";

import { useActionState } from "react";

import { LoaderCircle } from "lucide-react";

import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Field, Input } from "@/components/ui/field";

import { updatePassword } from "../actions";
import { initialAuthState, type AuthState } from "../state";

export function ResetPasswordForm() {
  const [state, formAction, pending] = useActionState<AuthState, FormData>(
    updatePassword,
    initialAuthState,
  );

  return (
    <form action={formAction} className="space-y-5">
      {state.error ? <Alert tone="error">{state.error}</Alert> : null}

      <Field htmlFor="password" label="Contraseña nueva" hint="Mínimo 8 caracteres.">
        <Input
          id="password"
          name="password"
          type="password"
          autoComplete="new-password"
          required
          minLength={8}
          placeholder="••••••••"
        />
      </Field>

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

      <Button type="submit" disabled={pending} className="w-full" size="lg">
        {pending ? (
          <>
            <LoaderCircle aria-hidden="true" className="size-4 animate-spin" />
            Guardando…
          </>
        ) : (
          "Guardar contraseña"
        )}
      </Button>
    </form>
  );
}
