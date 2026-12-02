import Link from "next/link";

import { LayoutList, LogOut, Plus } from "lucide-react";

import { Button, buttonStyles } from "@/components/ui/button";

import { signOut } from "../actions";
import { getCurrentUser } from "../queries";

/**
 * Header actions block. Server Component: reads the session and decides what
 * to show, without sending anything auth-related to the client.
 */
export async function UserMenu() {
  const user = await getCurrentUser();

  if (!user) {
    return (
      <div className="flex items-center gap-2">
        <Link
          href="/login"
          className={buttonStyles({ variant: "ghost", size: "sm" })}
        >
          Iniciar sesión
        </Link>
        <Link
          href="/avisos/nuevo"
          className={buttonStyles({ variant: "primary", size: "sm" })}
        >
          <Plus aria-hidden="true" className="size-4" />
          Publicar aviso
        </Link>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-2">
      <Link
        href="/mis-avisos"
        className={buttonStyles({ variant: "ghost", size: "sm" })}
      >
        <LayoutList aria-hidden="true" className="size-4" />
        <span className="hidden sm:inline">Mis avisos</span>
      </Link>

      <Link
        href="/avisos/nuevo"
        className={buttonStyles({ variant: "primary", size: "sm" })}
      >
        <Plus aria-hidden="true" className="size-4" />
        <span className="hidden sm:inline">Publicar aviso</span>
        <span className="sm:hidden">Publicar</span>
      </Link>

      <form action={signOut}>
        <Button
          type="submit"
          variant="outline"
          size="sm"
          title={`Cerrar sesión (${user.email})`}
          aria-label={`Cerrar sesión de ${user.email}`}
        >
          <LogOut aria-hidden="true" className="size-4" />
        </Button>
      </form>
    </div>
  );
}
