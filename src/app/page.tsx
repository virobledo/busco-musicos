import Link from "next/link";
import { Suspense } from "react";
import type { Metadata } from "next";

import { SearchX } from "lucide-react";

import { Container } from "@/components/layout/container";
import { buttonStyles } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { PostCard } from "@/features/posts/components/post-card";
import { PostFilters } from "@/features/posts/components/post-filters";
import { listPosts } from "@/features/posts/queries";
import { POST_TYPES } from "@/features/posts/constants";
import {
  filtersFromSearchParams,
  type RawSearchParams,
} from "@/features/posts/schemas";

type Props = {
  searchParams: Promise<RawSearchParams>;
};

/**
 * Type and location filters are indexable landing pages ("Busco músico en
 * Córdoba"), so they keep their own canonical. Instrument, genre and free
 * text would multiply into endless near-duplicates: they're dropped from the
 * canonical, and free-text searches aren't indexed at all.
 */
export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const filters = filtersFromSearchParams(await searchParams);

  const canonicalParams = new URLSearchParams();
  if (filters.type) canonicalParams.set("tipo", filters.type);
  if (filters.location) canonicalParams.set("ubicacion", filters.location);
  const query = canonicalParams.toString();

  const typeLabel = POST_TYPES.find(
    (type) => type.value === filters.type,
  )?.label;
  const landing = [
    typeLabel ?? (filters.location ? "Avisos de músicos" : null),
    filters.location ? `en ${filters.location}` : null,
  ]
    .filter(Boolean)
    .join(" ");

  return {
    ...(landing ? { title: landing } : {}),
    alternates: { canonical: query ? `/?${query}` : "/" },
    ...(filters.q ? { robots: { index: false, follow: true } } : {}),
  };
}

function Hero() {
  return (
    <div className="border-b border-line bg-card">
      <Container className="py-10 sm:py-14">
        <div className="max-w-2xl">
          <h1 className="text-4xl leading-[1.1] font-semibold tracking-tight text-ink sm:text-5xl">
            Encontrá con quién tocar.
          </h1>
          <p className="mt-4 text-lg leading-relaxed text-ink-soft">
            Clasificados de bandas que buscan músicos y de músicos que se ofrecen.
            Publicá el tuyo en dos minutos.
          </p>
          {/* <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/avisos/nuevo" className={buttonStyles({ size: "lg" })}>
              Publicar un aviso
            </Link>
            <Link
              href="/?tipo=me_ofrezco"
              className={buttonStyles({ variant: "outline", size: "lg" })}
            >
              Ver músicos disponibles
            </Link>
          </div> */}
        </div>
      </Container>
    </div>
  );
}

function GridSkeleton() {
  return (
    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: 6 }).map((_, i) => (
        <div
          key={i}
          className="h-80 animate-pulse rounded-xl border border-line bg-card"
        />
      ))}
    </div>
  );
}

/** Split into its own component so it can be wrapped in Suspense. */
async function PostListing({ searchParams }: Props) {
  const filters = filtersFromSearchParams(await searchParams);

  const { posts, total } = await listPosts(filters);

  return (
    <>
      <PostFilters
        values={filters}
        shown={posts.length}
        total={total}
      />

      <div className="mt-8">
        {posts.length === 0 ? (
          <EmptyState
            icon={SearchX}
            title="No encontramos avisos con esos filtros"
            description="Probá ampliando la búsqueda, o publicá vos el aviso que estás buscando."
          >
            <Link href="/avisos/nuevo" className={buttonStyles()}>
              Publicar un aviso
            </Link>
          </EmptyState>
        ) : (
          <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {posts.map((post) => (
              <li key={post.id}>
                <PostCard post={post} />
              </li>
            ))}
          </ul>
        )}
      </div>
    </>
  );
}

export default function HomePage({ searchParams }: Props) {
  return (
    <>
      <Hero />
      <Container className="py-10 sm:py-12">
        <Suspense fallback={<GridSkeleton />}>
          <PostListing searchParams={searchParams} />
        </Suspense>
      </Container>
    </>
  );
}
