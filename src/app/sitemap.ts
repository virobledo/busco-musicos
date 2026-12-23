import type { MetadataRoute } from "next";

import { listSitemapPosts } from "@/features/posts/queries";
import { env } from "@/lib/env";

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const posts = await listSitemapPosts();
  const base = env.NEXT_PUBLIC_SITE_URL;

  return [
    {
      url: base,
      lastModified: posts[0]?.updated_at ?? new Date(),
      changeFrequency: "hourly",
      priority: 1,
    },
    ...posts.map((post) => ({
      url: `${base}/avisos/${post.slug}`,
      lastModified: post.updated_at,
      changeFrequency: "weekly" as const,
      priority: 0.7,
    })),
  ];
}
