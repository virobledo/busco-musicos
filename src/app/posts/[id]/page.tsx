import Image from "next/image";
import Link from "next/link";
import { notFound, permanentRedirect } from "next/navigation";
import type { Metadata } from "next";

import {
  ArrowLeft,
  CalendarDays,
  MapPin,
  MessageCircle,
  Music2,
  Phone,
  SquarePen,
  Tag,
} from "lucide-react";

import { Container } from "@/components/layout/container";
import { Alert } from "@/components/ui/alert";
import { buttonStyles } from "@/components/ui/button";
import { Card, CardBody, CardHeader, CardTitle } from "@/components/ui/card";
import {
  StatusBadge,
  TypeBadge,
} from "@/features/posts/components/post-badges";
import { ContactEmailButton } from "@/features/posts/components/contact-email-button";
import { ShareButton } from "@/features/posts/components/share-button";
import { SocialLinks } from "@/features/posts/components/social-links";
import { formatLocation } from "@/features/posts/location";
import { getPost } from "@/features/posts/queries";
import { isUuid } from "@/features/posts/schemas";
import { getCurrentUser } from "@/features/auth/queries";
import { env } from "@/lib/env";
import { formatDate, truncate } from "@/lib/utils";
import type { Post } from "@/features/posts/types";

type Props = {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const post = await getPost((await params).id);

  if (!post) return { title: "Aviso no encontrado" };

  const url = `/avisos/${post.slug}`;
  const lead = `${post.tipo === "busco_musico" ? "Buscan" : "Se ofrece"} ${post.instrumento} en ${formatLocation(post)}.`;
  const description = truncate(`${lead} ${post.descripcion}`, 155);
  const images = [
    post.imagen_url
      ? { url: post.imagen_url, alt: post.titulo }
      : { url: `${url}/imagen`, width: 1200, height: 630, alt: post.titulo },
  ];

  return {
    title: post.titulo,
    description,
    alternates: { canonical: url },
    // A page-level `openGraph` replaces the layout's whole object, so the
    // site-wide fields are repeated here.
    openGraph: {
      type: "article",
      locale: "es_AR",
      siteName: "Busco Músicos",
      url,
      title: post.titulo,
      description,
      publishedTime: post.created_at,
      modifiedTime: post.updated_at,
      images,
    },
    twitter: {
      card: "summary_large_image",
      title: post.titulo,
      description,
      images,
    },
  };
}

/** WhatsApp link if the phone looks like a number; otherwise `tel:`. */
function phoneLink(phone: string) {
  const digitsOnly = phone.replace(/\D/g, "");
  return digitsOnly.length >= 8
    ? `https://wa.me/${digitsOnly}`
    : `tel:${phone}`;
}

function Contact({ post }: { post: Post }) {
  const subject = encodeURIComponent(`Tu aviso en Busco Músicos: ${post.titulo}`);

  return (
    <Card className="lg:sticky lg:top-24">
      <CardHeader>
        <CardTitle className="text-base">Contacto</CardTitle>
        <p className="mt-1 text-sm text-ink-soft">{post.contacto_nombre}</p>
      </CardHeader>
      <CardBody className="space-y-3">
        <ContactEmailButton
          postId={post.id}
          subject={subject}
          variant={post.tipo === "busco_musico" ? "primary" : "ofrezco"}
        />

        {post.contacto_telefono ? (
          <a
            href={phoneLink(post.contacto_telefono)}
            target="_blank"
            rel="noopener noreferrer"
            className={buttonStyles({ variant: "outline", className: "w-full" })}
          >
            <MessageCircle aria-hidden="true" className="size-4" />
            {post.contacto_telefono}
          </a>
        ) : null}

        {post.contacto_telefono ? (
          <dl className="border-t border-line pt-4 text-sm">
            <div className="flex items-center gap-2 text-ink-soft">
              <Phone aria-hidden="true" className="size-4 shrink-0" strokeWidth={1.75} />
              <dt className="sr-only">Teléfono</dt>
              <dd>{post.contacto_telefono}</dd>
            </div>
          </dl>
        ) : null}
      </CardBody>
    </Card>
  );
}

export default async function PostPage({ params, searchParams }: Props) {
  const { id } = await params;
  const [post, user, query] = await Promise.all([
    getPost(id),
    getCurrentUser(),
    searchParams,
  ]);

  // RLS already returns `null` for someone else's paused or closed posts.
  if (!post) notFound();
  if (isUuid(id)) permanentRedirect(`/avisos/${post.slug}`);

  const isMine = user?.id === post.user_id;
  const justPublished = query.publicado === "1";
  const justUpdated = query.actualizado === "1";

  // Structured data for search engines. `<` is escaped so a title can't
  // close the <script> tag (XSS).
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: post.titulo,
    description: truncate(post.descripcion, 300),
    datePublished: post.created_at,
    dateModified: post.updated_at,
    url: `${env.NEXT_PUBLIC_SITE_URL}/avisos/${post.slug}`,
    image: post.imagen_url ?? `${env.NEXT_PUBLIC_SITE_URL}/avisos/${post.slug}/imagen`,
    about: post.instrumento,
    genre: post.genero_musical,
    contentLocation: { "@type": "Place", name: formatLocation(post) },
    publisher: { "@type": "Organization", name: "Busco Músicos" },
  };

  return (
    <Container className="py-8 sm:py-12">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
        }}
      />
      <div className="flex items-center justify-between gap-4">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-ink-soft transition-colors hover:text-ink"
        >
          <ArrowLeft aria-hidden="true" className="size-4" />
          Volver a los avisos
        </Link>
        <ShareButton title={post.titulo} />
      </div>

      {justPublished ? (
        <Alert tone="success" className="mt-6">
          ¡Listo! Tu aviso ya está publicado y visible para todos.
        </Alert>
      ) : null}
      {justUpdated ? (
        <Alert tone="success" className="mt-6">
          Guardamos los cambios.
        </Alert>
      ) : null}

      {isMine && post.estado !== "activo" ? (
        <Alert tone="info" className="mt-6">
          Este aviso está <strong>{post.estado}</strong>, así que solo lo ves
          vos. Podés reactivarlo desde{" "}
          <Link
            href="/mis-avisos"
            className="font-medium text-ink underline underline-offset-4 hover:text-busco"
          >
            Mis avisos
          </Link>
          .
        </Alert>
      ) : null}

      <div className="mt-6 grid gap-8 lg:grid-cols-[minmax(0,1fr)_20rem] lg:gap-10">
        {/* ---------------- Main column ---------------- */}
        <article>
          {post.imagen_url ? (
            <div className="relative aspect-16/9 overflow-hidden rounded-xl border border-line bg-card">
              <Image
                src={post.imagen_url}
                alt={`Imagen del aviso: ${post.titulo}`}
                fill
                priority
                sizes="(min-width: 1024px) 720px, 100vw"
                className="object-cover"
              />
            </div>
          ) : null}

          <div className={post.imagen_url ? "mt-6" : undefined}>
            <div className="flex flex-wrap items-center gap-2">
              <TypeBadge type={post.tipo} />
              {isMine ? <StatusBadge status={post.estado} /> : null}
            </div>

            <h1 className="mt-4 text-3xl leading-tight font-semibold tracking-tight text-ink sm:text-4xl">
              {post.titulo}
            </h1>

            <div className="mt-5 flex flex-wrap items-center justify-between gap-x-6 gap-y-2 text-sm text-ink-soft">
              <div className="flex items-center gap-1.5">
                <Music2 aria-hidden="true" className="size-4" strokeWidth={1.75} />
                <div className="sr-only">Instrumento</div>
                <div className="font-medium text-ink">{post.instrumento}</div>
              </div>
              <div className="flex items-center gap-1.5">
                <Tag aria-hidden="true" className="size-4" strokeWidth={1.75} />
                <div className="sr-only">Género</div>
                <div>{post.genero_musical}</div>
              </div>
              <div className="flex items-center gap-1.5">
                <MapPin aria-hidden="true" className="size-4" strokeWidth={1.75} />
                <div className="sr-only">Ubicación</div>
                <div>{formatLocation(post)}</div>
              </div>
              <div className="flex items-center gap-1.5">
                <CalendarDays aria-hidden="true" className="size-4" strokeWidth={1.75} />
                <div className="sr-only">Publicado</div>
                <div>
                  <time dateTime={post.created_at}>
                    {formatDate(post.created_at)}
                  </time>
                </div>
              </div>
            </div>

            <div className="mt-8 border-t border-line pt-8">
              <p className="text-base leading-relaxed whitespace-pre-line text-ink">
                {post.descripcion}
              </p>
            </div>

            <SocialLinks post={post} className="mt-8" />

            {isMine ? (
              <div className="mt-8 flex flex-wrap gap-3 border-t border-line pt-8">
                <Link
                  href={`/avisos/${post.slug}/editar`}
                  className={buttonStyles({ variant: "outline" })}
                >
                  <SquarePen aria-hidden="true" className="size-4" />
                  Editar aviso
                </Link>
                <Link
                  href="/mis-avisos"
                  className={buttonStyles({ variant: "ghost" })}
                >
                  Ir a mis avisos
                </Link>
              </div>
            ) : null}
          </div>
        </article>

        {/* ---------------- Sidebar ---------------- */}
        <aside>
          <Contact post={post} />
        </aside>
      </div>
    </Container>
  );
}
