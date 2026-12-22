import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";

import { AudioLines, MapPin, Music2, Plus } from "lucide-react";

import { Container } from "@/components/layout/container";
import { buttonStyles } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { PostActions } from "@/features/posts/components/post-actions";
import {
  StatusBadge,
  TypeBadge,
} from "@/features/posts/components/post-badges";
import { POST_STATUS_HELP } from "@/features/posts/constants";
import { formatLocation } from "@/features/posts/location";
import { listMyPosts } from "@/features/posts/queries";
import type { Post } from "@/features/posts/types";
import { requireUser } from "@/features/auth/queries";
import { cn, formatDate } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Mis avisos",
  robots: { index: false },
};

function Thumbnail({ post }: { post: Post }) {
  return (
    <div className="relative size-20 shrink-0 overflow-hidden rounded-xl border border-line bg-surface sm:size-24">
      {post.imagen_url ? (
        <Image
          src={post.imagen_url}
          alt=""
          fill
          sizes="96px"
          className="object-cover"
        />
      ) : (
        <div
          className={cn(
            "grid size-full place-items-center",
            post.tipo === "busco_musico"
              ? "bg-busco-soft text-busco"
              : "bg-ofrezco-soft text-ofrezco",
          )}
        >
          <AudioLines aria-hidden="true" className="size-6 opacity-50" strokeWidth={1.5} />
        </div>
      )}
    </div>
  );
}

function MyPostRow({ post }: { post: Post }) {
  return (
    <li
      className={cn(
        "rounded-xl border border-line bg-card p-4 shadow-card sm:p-5",
        post.estado === "cerrado" && "opacity-70",
      )}
    >
      <div className="flex gap-4">
        <Thumbnail post={post} />

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <TypeBadge type={post.tipo} withIcon={false} />
            <StatusBadge status={post.estado} />
          </div>

          <h2 className="mt-2 truncate text-base font-semibold text-ink">
            <Link
              href={`/avisos/${post.slug}`}
              className="hover:underline underline-offset-4"
            >
              {post.titulo}
            </Link>
          </h2>

          <dl className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-ink-soft">
            <div className="flex items-center gap-1.5">
              <Music2 aria-hidden="true" className="size-3.5" strokeWidth={1.75} />
              <dt className="sr-only">Instrumento</dt>
              <dd>{post.instrumento}</dd>
            </div>
            <div className="flex items-center gap-1.5">
              <MapPin aria-hidden="true" className="size-3.5" strokeWidth={1.75} />
              <dt className="sr-only">Ubicación</dt>
              <dd>{formatLocation(post)}</dd>
            </div>
            <div>
              <dt className="sr-only">Publicado</dt>
              <dd>
                <time dateTime={post.created_at}>
                  {formatDate(post.created_at)}
                </time>
              </dd>
            </div>
          </dl>

          <p className="mt-1.5 text-xs text-ink-soft">
            {POST_STATUS_HELP[post.estado]}
          </p>
        </div>
      </div>

      <div className="mt-4 border-t border-line pt-4">
        <PostActions id={post.id} slug={post.slug} status={post.estado} />
      </div>
    </li>
  );
}

export default async function MyPostsPage() {
  const user = await requireUser("/mis-avisos");
  const posts = await listMyPosts(user.id);

  const activeCount = posts.filter((p) => p.estado === "activo").length;

  return (
    <Container className="py-8 sm:py-12">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
            Mis avisos
          </h1>
          <p className="mt-2 text-sm text-ink-soft">
            {posts.length === 0
              ? "Todavía no publicaste ninguno."
              : `${posts.length} ${posts.length === 1 ? "aviso" : "avisos"} · ${activeCount} ${activeCount === 1 ? "activo" : "activos"}`}
          </p>
        </div>

        <Link href="/avisos/nuevo" className={buttonStyles()}>
          <Plus aria-hidden="true" className="size-4" />
          Publicar aviso
        </Link>
      </header>

      <div className="mt-8">
        {posts.length === 0 ? (
          <EmptyState
            icon={AudioLines}
            title="Todavía no publicaste avisos"
            description="Publicá el primero y empezá a recibir contactos de músicos y bandas."
          >
            <Link href="/avisos/nuevo" className={buttonStyles()}>
              <Plus aria-hidden="true" className="size-4" />
              Publicar mi primer aviso
            </Link>
          </EmptyState>
        ) : (
          <ul className="space-y-4">
            {posts.map((post) => (
              <MyPostRow key={post.id} post={post} />
            ))}
          </ul>
        )}
      </div>
    </Container>
  );
}
