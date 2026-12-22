"use client";

import Link from "next/link";
import { useState, useTransition } from "react";

import { CircleCheck, CirclePause, LoaderCircle, SquarePen, Trash2 } from "lucide-react";

import { Button, buttonStyles } from "@/components/ui/button";
import type { PostStatus } from "@/types/database";

import { changePostStatus, deletePost } from "../actions";

type Props = {
  id: string;
  slug: string;
  status: PostStatus;
};

/**
 * Actions for one of your own posts in the "Mis avisos" dashboard.
 * Deleting asks for inline confirmation instead of opening a `confirm()`.
 */
export function PostActions({ id, slug, status }: Props) {
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [confirmingDelete, setConfirmingDelete] = useState(false);

  function run(action: () => Promise<{ error?: string }>) {
    setError(null);
    startTransition(async () => {
      const result = await action();
      if (result?.error) setError(result.error);
    });
  }

  function changeStatus(next: PostStatus) {
    run(() => changePostStatus(id, next));
  }

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center gap-2">
        <Link
          href={`/avisos/${slug}/editar`}
          className={buttonStyles({ variant: "outline", size: "sm" })}
        >
          <SquarePen aria-hidden="true" className="size-4" />
          Editar
        </Link>

        {status === "activo" ? (
          <Button
            variant="outline"
            size="sm"
            disabled={pending}
            onClick={() => changeStatus("pausado")}
          >
            <CirclePause aria-hidden="true" className="size-4" />
            Pausar
          </Button>
        ) : (
          <Button
            variant="outline"
            size="sm"
            disabled={pending}
            onClick={() => changeStatus("activo")}
          >
            <CircleCheck aria-hidden="true" className="size-4" />
            Reactivar
          </Button>
        )}

        {status !== "cerrado" ? (
          <Button
            variant="outline"
            size="sm"
            disabled={pending}
            onClick={() => changeStatus("cerrado")}
          >
            Cerrar
          </Button>
        ) : null}

        {confirmingDelete ? (
          <span className="inline-flex items-center gap-2 rounded-xl bg-danger-soft px-3 py-1.5 text-xs font-medium text-danger">
            ¿Eliminar definitivamente?
            <button
              type="button"
              disabled={pending}
              onClick={() => run(() => deletePost(id))}
              className="underline underline-offset-2 hover:no-underline"
            >
              Sí, eliminar
            </button>
            <button
              type="button"
              onClick={() => setConfirmingDelete(false)}
              className="text-ink-soft underline underline-offset-2 hover:no-underline"
            >
              Cancelar
            </button>
          </span>
        ) : (
          <Button
            variant="danger"
            size="sm"
            disabled={pending}
            onClick={() => setConfirmingDelete(true)}
            aria-label="Eliminar aviso"
          >
            <Trash2 aria-hidden="true" className="size-4" />
          </Button>
        )}

        {pending ? (
          <LoaderCircle
            aria-hidden="true"
            className="size-4 animate-spin text-ink-soft"
          />
        ) : null}
      </div>

      {error ? (
        <p role="alert" className="text-xs font-medium text-danger">
          {error}
        </p>
      ) : null}
    </div>
  );
}
