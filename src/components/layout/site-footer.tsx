import Link from "next/link";
import { Suspense } from "react";

import { Container } from "@/components/layout/container";
import { getCurrentUser } from "@/features/auth/queries";

const LINK_CLASS = "text-ink-soft transition-colors hover:text-ink";

/** Reads the session per request; Suspense keeps it from blocking the page. */
async function MyPostsLink() {
  const user = await getCurrentUser();
  if (!user) return null;

  return (
    <Link href="/mis-avisos" className={LINK_CLASS}>
      Mis avisos
    </Link>
  );
}

export function SiteFooter() {
  return (
    <footer className="mt-20 border-t border-line bg-card">
      <Container className="flex flex-col items-center justify-between gap-4 py-10 sm:flex-row">
        <p className="text-sm text-ink-soft">
          Busco Músicos · clasificados para encontrar músicos y bandas.
        </p>
        <nav className="flex items-center gap-6 text-sm">
          <Link href="/" className={LINK_CLASS}>
            Avisos
          </Link>
          <Link href="/avisos/nuevo" className={LINK_CLASS}>
            Publicar
          </Link>
          <Suspense fallback={null}>
            <MyPostsLink />
          </Suspense>
        </nav>
      </Container>
    </footer>
  );
}
