import type { ComponentProps } from "react";

import { cn } from "@/lib/utils";

export type BadgeTone =
  | "busco"
  | "ofrezco"
  | "neutral"
  | "muted"
  | "danger";

const TONES: Record<BadgeTone, string> = {
  busco: "bg-busco-soft text-busco ring-1 ring-busco/15",
  ofrezco: "bg-ofrezco-soft text-ofrezco ring-1 ring-ofrezco/15",
  neutral: "bg-ink/5 text-ink ring-1 ring-ink/10",
  muted: "bg-surface text-ink-soft ring-1 ring-line",
  danger: "bg-danger-soft text-danger ring-1 ring-danger/15",
};

type BadgeProps = ComponentProps<"span"> & {
  tone?: BadgeTone;
};

/** Single-size pill: used for post type, status and metadata. */
export function Badge({ tone = "neutral", className, ...props }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1",
        "text-xs font-medium whitespace-nowrap",
        TONES[tone],
        className,
      )}
      {...props}
    />
  );
}
