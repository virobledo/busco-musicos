import type { NextConfig } from "next";

/**
 * The `avisos-imagenes` bucket is public, so images are served from
 * `<project-ref>.supabase.co/storage/v1/object/public/...`. That host has to be
 * allowed in `next/image`.
 *
 * It's derived from the env var instead of hardcoded, so the same config works
 * with any Supabase project.
 *
 * NOTE: this file is evaluated ONLY ONCE when the server starts. Next hot-reloads
 * `.env.local`, but doesn't re-run this config, so if you change
 * `NEXT_PUBLIC_SUPABASE_URL` you have to restart `npm run dev`. Otherwise
 * `next/image` keeps the old hostname and responds
 * `"url" parameter is not allowed`.
 */
function supabaseImagePattern() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  if (!url) return [];

  try {
    const { protocol, hostname } = new URL(url);
    return [
      {
        protocol: protocol.replace(":", "") as "http" | "https",
        hostname,
        pathname: "/storage/v1/object/public/**",
      },
    ];
  } catch {
    // Invalid URL: `src/lib/env.ts` will throw a much clearer error.
    return [];
  }
}

/**
 * Route folders in `src/app/` are named in English, but the public URLs stay in
 * Spanish. Each entry maps a public (Spanish) URL to its internal (English)
 * route. Specific paths go before the dynamic `:id` ones.
 *
 * - `rewrites`: the Spanish URL serves the English route, without changing the
 *   address bar.
 * - `redirects`: the English path sends you to the Spanish URL, so each page
 *   has a single public URL. No loop: redirects only see the incoming URL, and
 *   a rewrite's destination doesn't go through them again.
 *
 * Gotcha: `revalidatePath` needs the internal path (`/posts/...`), not the URL.
 */
const ROUTES: { url: string; route: string }[] = [
  { url: "/avisos/nuevo", route: "/posts/new" },
  { url: "/avisos/:id/editar", route: "/posts/:id/edit" },
  { url: "/avisos/:id/imagen", route: "/posts/:id/share-image" },
  { url: "/avisos/:id", route: "/posts/:id" },
  { url: "/mis-avisos", route: "/my-posts" },
  { url: "/registro", route: "/signup" },
  { url: "/recuperar", route: "/forgot-password" },
  { url: "/nueva-contrasena", route: "/reset-password" },
  { url: "/auth/confirmar", route: "/auth/confirm" },
];

const nextConfig: NextConfig = {
  async rewrites() {
    return ROUTES.map(({ url, route }) => ({ source: url, destination: route }));
  },
  async redirects() {
    return ROUTES.map(({ url, route }) => ({
      source: route,
      destination: url,
      permanent: false,
    }));
  },
  images: {
    remotePatterns: supabaseImagePattern(),
    localPatterns: [
      {
        pathname: '/assets/images/**',
        search: '',
      },
    ],
  },
};

export default nextConfig;
