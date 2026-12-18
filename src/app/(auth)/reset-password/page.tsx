import type { Metadata } from "next";

import { Card, CardBody, CardHeader, CardTitle } from "@/components/ui/card";
import { ResetPasswordForm } from "@/features/auth/components/reset-password-form";
import { requireUser } from "@/features/auth/queries";

export const metadata: Metadata = {
  title: "Nueva contraseña",
  robots: { index: false },
};

export default async function ResetPasswordPage() {
  await requireUser("/nueva-contrasena");

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-2xl">Elegí una contraseña nueva</CardTitle>
        <p className="mt-2 text-sm leading-relaxed text-ink-soft">
          Al guardarla quedás con la sesión iniciada.
        </p>
      </CardHeader>
      <CardBody>
        <ResetPasswordForm />
      </CardBody>
    </Card>
  );
}
