import { ImageResponse } from "next/og";

import { SHARE_IMAGE_SIZE, ShareImage } from "@/components/og/share-image";

export const alt = "Busco Músicos · clasificados para encontrar músicos y bandas";
export const size = SHARE_IMAGE_SIZE;
export const contentType = "image/png";

export default function Image() {
  return new ImageResponse(
    (
      <ShareImage
        eyebrow="Clasificados para músicos"
        eyebrowColor="#1db954"
        title="Encontrá con quién tocar."
        subtitle="Bandas que buscan músicos y músicos que se ofrecen, en todo el país."
      />
    ),
    size,
  );
}
