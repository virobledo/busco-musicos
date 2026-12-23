import { ImageResponse } from "next/og";

import { SHARE_IMAGE_SIZE, ShareImage } from "@/components/og/share-image";
import { getPostForShareImage } from "@/features/posts/queries";
import { formatLocation } from "@/features/posts/location";

/**
 * Share image for posts without a cover (`/avisos/<slug>/imagen`). A Route
 * Handler instead of an `opengraph-image` file because that convention would
 * override the cover of the posts that do have one, and Satori can't draw
 * the WebP covers anyway.
 */
export const revalidate = 3600;

export async function GET(
  _request: Request,
  ctx: RouteContext<"/posts/[id]/share-image">,
) {
  const { id } = await ctx.params;
  const post = await getPostForShareImage(id);

  if (!post) {
    return new Response("Not found", { status: 404 });
  }

  const busco = post.tipo === "busco_musico";

  return new ImageResponse(
    (
      <ShareImage
        eyebrow={busco ? "Busco músico" : "Me ofrezco"}
        eyebrowColor={busco ? "#1db954" : "#7c5cff"}
        title={post.titulo}
        subtitle={`${post.instrumento} · ${formatLocation(post)}`}
      />
    ),
    SHARE_IMAGE_SIZE,
  );
}
