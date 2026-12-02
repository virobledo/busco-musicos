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

const nextConfig: NextConfig = {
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
