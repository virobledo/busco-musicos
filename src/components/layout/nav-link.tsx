"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ComponentProps } from "react";

import { buttonStyles } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type NavLinkProps = Omit<ComponentProps<typeof Link>, "href" | "className"> & {
  /** Public (Spanish) URL. */
  href: string;
  /**
   * Regex source (string, so it can come from a Server Component) for the
   * URLs where the link counts as active. Defaults to an exact `href` match.
   */
  activePattern?: string;
};

/**
 * Header link with an active state. Client Component because it reads the URL
 * with `usePathname`, which returns the public URL (`/mis-avisos`), not the
 * rewritten internal route (`/my-posts`).
 */
export function NavLink({
  href,
  activePattern,
  children,
  ...props
}: NavLinkProps) {
  const pathname = usePathname();
  const active = activePattern
    ? new RegExp(activePattern).test(pathname)
    : pathname === href;

  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={cn(
        buttonStyles({ variant: "ghost", size: "sm" }),
        active && "bg-ink/5 text-ink",
      )}
      {...props}
    >
      {children}
    </Link>
  );
}
