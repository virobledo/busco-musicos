import { BrandMark } from "@/components/icons/brand-mark";

/** Open Graph standard: what WhatsApp, Facebook and X expect. */
export const SHARE_IMAGE_SIZE = { width: 1200, height: 630 };

type Props = {
  eyebrow: string;
  eyebrowColor: string;
  title: string;
  subtitle?: string;
};

/**
 * Layout for the generated share images. Rendered by `ImageResponse` (Satori):
 * inline styles only, and every element with more than one child needs
 * `display: flex`.
 */
export function ShareImage({ eyebrow, eyebrowColor, title, subtitle }: Props) {
  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        padding: 72,
        background: "#fafafa",
        color: "#141414",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
        <BrandMark size={64} />
        <div style={{ display: "flex", fontSize: 34, fontWeight: 600 }}>
          Busco<span style={{ color: "#6b6b6b" }}>Músicos</span>
        </div>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
        <div
          style={{
            display: "flex",
            alignSelf: "flex-start",
            padding: "10px 24px",
            borderRadius: 999,
            background: eyebrowColor,
            color: "#fff",
            fontSize: 28,
            fontWeight: 600,
          }}
        >
          {eyebrow}
        </div>
        <div
          style={{
            display: "flex",
            fontSize: title.length > 60 ? 56 : 68,
            fontWeight: 700,
            lineHeight: 1.1,
            letterSpacing: "-0.02em",
          }}
        >
          {title.length > 110 ? `${title.slice(0, 107)}…` : title}
        </div>
        {subtitle ? (
          <div style={{ display: "flex", fontSize: 32, color: "#6b6b6b" }}>
            {subtitle}
          </div>
        ) : null}
      </div>
    </div>
  );
}
