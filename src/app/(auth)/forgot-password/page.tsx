import type { Metadata } from "next";

import { Card, CardBody, CardHeader, CardTitle } from "@/components/ui/card";
import { ForgotPasswordForm } from "@/features/auth/components/forgot-password-form";

export const metadata: Metadata = {
  title: "Recuperar contraseña",
  description: "Pedí un link para elegir una contraseña nueva.",
  robots: { index: false },
};

export default function ForgotPasswordPage() {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-2xl">Recuperar contraseña</CardTitle>
        <p className="mt-2 text-sm leading-relaxed text-ink-soft">
          Poné el email con el que te registraste y te mandamos un link para
          elegir una nueva.
        </p>
      </CardHeader>
      <CardBody>
        <ForgotPasswordForm />
      </CardBody>
    </Card>
  );
}
