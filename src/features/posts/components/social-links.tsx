import { Link2 } from "lucide-react";

import {
  InstagramIcon,
  YoutubeIcon,
  type LineIcon,
} from "@/components/icons/brand-icons";
import { cn } from "@/lib/utils";

import type { Post } from "../types";

type SocialField = keyof Pick<
  Post,
  "youtube_url" | "instagram_url" | "otra_red_url"
>;

const NETWORKS = [
  {
    key: "youtube_url",
    label: "YouTube",
    icon: YoutubeIcon,
    hover: "hover:border-[#ff0000]/30 hover:text-[#ff0000]",
  },
  {
    key: "instagram_url",
    label: "Instagram",
    icon: InstagramIcon,
    hover: "hover:border-ofrezco/40 hover:text-ofrezco",
  },
  {
    key: "otra_red_url",
    label: "Otro link",
    icon: Link2,
    hover: "hover:border-ink/30 hover:text-ink",
  },
] as const satisfies ReadonlyArray<{
  key: SocialField;
  label: string;
  icon: LineIcon;
  hover: string;
}>;

/**
 * The post's social links. Each button is hidden if its field is empty, and
 * the whole component renders nothing if none was filled in.
 */
export function SocialLinks({
  post,
  className,
}: {
  post: Pick<Post, "youtube_url" | "instagram_url" | "otra_red_url">;
  className?: string;
}) {
  const available = NETWORKS.filter((network) => post[network.key]);

  if (available.length === 0) return null;

  return (
    <ul className={cn("flex flex-wrap items-center gap-2", className)}>
      {available.map(({ key, label, icon: Icon, hover }) => (
        <li key={key}>
          <a
            href={post[key] as string}
            target="_blank"
            rel="noopener noreferrer nofollow"
            className={cn(
              "inline-flex items-center gap-2 rounded-xl border border-line bg-card",
              "px-3.5 py-2 text-sm font-medium text-ink-soft",
              "transition-colors duration-150",
              hover,
            )}
          >
            <Icon aria-hidden="true" className="size-4" strokeWidth={1.75} />
            {label}
          </a>
        </li>
      ))}
    </ul>
  );
}
