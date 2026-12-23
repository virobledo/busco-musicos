import type { MetadataRoute } from "next";

import { env } from "@/lib/env";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: [
        "/mis-avisos",
        "/avisos/nuevo",
        "/avisos/*/editar",
        "/login",
        "/registro",
        "/recuperar",
        "/nueva-contrasena",
        "/auth/",
      ],
    },
    sitemap: `${env.NEXT_PUBLIC_SITE_URL}/sitemap.xml`,
  };
}
