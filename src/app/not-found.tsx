import Link from "next/link";
import type { Metadata } from "next";

import { AudioLines, Disc3 } from "lucide-react";

import { Container } from "@/components/layout/container";
import { buttonStyles } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Página no encontrada",
};

export default function NotFound() {
  return (
    <Container className="flex min-h-[calc(100dvh-16rem)] flex-col items-center justify-center py-16 text-center">
      <div className="relative isolate">
        <div
          aria-hidden="true"
          className="absolute inset-0 -z-10 scale-125 rounded-full bg-busco-soft blur-3xl"
        />
        <p
          aria-label="Error 404"
          className="flex items-center gap-2 text-7xl font-semibold tracking-tight text-ink sm:gap-3 sm:text-8xl"
        >
          <span aria-hidden="true">4</span>
          <span
            aria-hidden="true"
            className="flex size-16 items-center justify-center rounded-full bg-ink text-white shadow-card sm:size-20"
          >
            <Disc3
              className="size-10 animate-[spin_6s_linear_infinite] motion-reduce:animate-none sm:size-12"
              strokeWidth={1.5}
            />
          </span>
          <span aria-hidden="true">4</span>
        </p>
      </div>

      <p aria-hidden="true" className="mt-8 text-sm font-medium text-busco">
        Error 404
      </p>
      <h1 className="mt-2 text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
        Esta página no suena
      </h1>
      <p className="mt-3 max-w-md text-base leading-relaxed text-ink-soft">
        Puede que el aviso se haya cerrado, que lo hayan pausado, o que el link
        esté mal escrito.
      </p>

      <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
        <Link href="/" className={buttonStyles()}>
          <AudioLines aria-hidden="true" className="size-4" strokeWidth={2} />
          Ver todos los avisos
        </Link>
        <Link href="/avisos/nuevo" className={buttonStyles({ variant: "outline" })}>
          Publicar un aviso
        </Link>
      </div>
    </Container>
  );
}
