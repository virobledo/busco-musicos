import Image from "next/image";
import Link from "next/link";

import { AudioLines, MapPin, Music2 } from "lucide-react";

import { cn, formatRelativeDate, truncate } from "@/lib/utils";

import { formatLocation } from "../location";
import type { PostListItem } from "../types";
import { TypeBadge } from "./post-badges";

/** Post cover, or a tonal placeholder by type when there's no image. */
function Cover({ post }: { post: PostListItem }) {
  if (post.imagen_url) {
    return (
      <Image
        src={post.imagen_url}
        alt=""
        fill
        sizes="(min-width: 1024px) 384px, (min-width: 640px) 50vw, 100vw"
        className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
      />
    );
  }

  return (
    <div
      className={cn(
        "flex size-full items-center justify-center",
        post.tipo === "busco_musico"
          ? "bg-busco-soft text-busco"
          : "bg-ofrezco-soft text-ofrezco",
      )}
    >
      <AudioLines aria-hidden="true" className="size-9 opacity-50" strokeWidth={1.5} />
    </div>
  );
}

export function PostCard({ post }: { post: PostListItem }) {
  return (
    <article className="group h-full">
      <Link
        href={`/avisos/${post.slug}`}
        className={cn(
          "flex h-full flex-col overflow-hidden rounded-xl border border-line bg-card",
          "shadow-card transition-[box-shadow,transform,border-color] duration-200",
          "hover:-translate-y-0.5 hover:border-ink/15 hover:shadow-card-hover",
        )}
      >
        <div className="relative aspect-16/10 overflow-hidden bg-surface">
          <Cover post={post} />
          <TypeBadge
            type={post.tipo}
            className="absolute top-3 left-3 bg-card/95 backdrop-blur-sm"
          />
        </div>

        <div className="flex flex-1 flex-col p-5">
          <h3 className="text-base leading-snug font-semibold text-ink">
            {post.titulo}
          </h3>

          <p className="mt-2 flex-1 text-sm leading-relaxed text-ink-soft">
            {truncate(post.descripcion, 130)}
          </p>

          <dl className="mt-4 flex flex-wrap items-center justify-between gap-x-4 gap-y-1.5 text-sm text-ink-soft">
            <div className="flex items-center gap-1.5">
              <dt className="sr-only">Instrumento</dt>
              <Music2 aria-hidden="true" className="size-4 shrink-0" strokeWidth={1.75} />
              <dd className="font-medium text-ink">{post.instrumento}</dd>
            </div>
            <div className="flex items-center gap-1.5">
              <dt className="sr-only">Ubicación</dt>
              <MapPin aria-hidden="true" className="size-4 shrink-0" strokeWidth={1.75} />
              <dd>{formatLocation(post)}</dd>
            </div>
          </dl>

          <div className="mt-4 flex items-center justify-between gap-3 border-t border-line pt-4">
            <span className="text-xs font-medium text-ink-soft">
              {post.genero_musical}
            </span>
            <time
              dateTime={post.created_at}
              className="text-xs text-ink-soft/80"
            >
              {formatRelativeDate(post.created_at)}
            </time>
          </div>
        </div>
      </Link>
    </article>
  );
}
