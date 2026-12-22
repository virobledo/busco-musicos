import Link from "next/link";
import { notFound, permanentRedirect } from "next/navigation";
import type { Metadata } from "next";

import { ArrowLeft } from "lucide-react";

import { Container } from "@/components/layout/container";
import { PostForm } from "@/features/posts/components/post-form";
import { getPost } from "@/features/posts/queries";
import { isUuid } from "@/features/posts/schemas";
import { requireUser } from "@/features/auth/queries";

type Props = {
  params: Promise<{ id: string }>;
};

export const metadata: Metadata = {
  title: "Editar aviso",
  robots: { index: false },
};

export default async function EditPostPage({ params }: Props) {
  const { id } = await params;
  const user = await requireUser(`/avisos/${id}/editar`);
  const post = await getPost(id);

  // 404 both when it doesn't exist and when it belongs to someone else: we
  // don't reveal the difference. The UPDATE is blocked by RLS anyway.
  if (!post || post.user_id !== user.id) notFound();
  if (isUuid(id)) permanentRedirect(`/avisos/${post.slug}/editar`);

  return (
    <Container className="py-8 sm:py-12">
      <Link
        href={`/avisos/${post.slug}`}
        className="inline-flex items-center gap-1.5 text-sm font-medium text-ink-soft transition-colors hover:text-ink"
      >
        <ArrowLeft aria-hidden="true" className="size-4" />
        Volver al aviso
      </Link>

      <header className="mt-6 max-w-2xl">
        <h1 className="text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
          Editar aviso
        </h1>
        <p className="mt-3 text-base leading-relaxed text-ink-soft">
          Los cambios se ven al instante en el listado público.
        </p>
      </header>

      <div className="mt-10 max-w-4xl">
        <PostForm userId={user.id} userEmail={user.email} post={post} />
      </div>
    </Container>
  );
}
