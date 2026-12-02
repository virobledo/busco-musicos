import { Megaphone, UserRoundSearch } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import type { PostStatus, PostType } from "@/types/database";

import {
  POST_STATUS_LABEL,
  POST_STATUS_TONE,
  POST_TYPE_LABEL,
  POST_TYPE_TONE,
} from "../constants";

const TYPE_ICON = {
  busco_musico: UserRoundSearch,
  me_ofrezco: Megaphone,
} as const;

/** Pill that tells "busco músico" (green) apart from "me ofrezco" (violet). */
export function TypeBadge({
  type,
  withIcon = true,
  className,
}: {
  type: PostType;
  withIcon?: boolean;
  className?: string;
}) {
  const Icon = TYPE_ICON[type];

  return (
    <Badge tone={POST_TYPE_TONE[type]} className={className}>
      {withIcon ? (
        <Icon aria-hidden="true" className="size-3.5" strokeWidth={2} />
      ) : null}
      {POST_TYPE_LABEL[type]}
    </Badge>
  );
}

/** Only shown in "Mis avisos": the public listing is all `activo`. */
export function StatusBadge({
  status,
  className,
}: {
  status: PostStatus;
  className?: string;
}) {
  return (
    <Badge tone={POST_STATUS_TONE[status]} className={className}>
      {POST_STATUS_LABEL[status]}
    </Badge>
  );
}
