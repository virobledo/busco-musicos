import type { ComponentProps } from "react";

import { cn } from "@/lib/utils";

export type ButtonVariant =
  | "primary"
  | "ofrezco"
  | "neutral"
  | "outline"
  | "ghost"
  | "danger";

export type ButtonSize = "sm" | "md" | "lg";

const BASE =
  "inline-flex items-center justify-center gap-2 rounded-xl font-medium " +
  "transition-[background-color,border-color,color,box-shadow,transform] duration-150 " +
  "active:scale-[0.985] disabled:pointer-events-none disabled:opacity-50 " +
  "whitespace-nowrap select-none";

const VARIANTS: Record<ButtonVariant, string> = {
  primary: "bg-busco text-white shadow-card hover:bg-busco/90",
  ofrezco: "bg-ofrezco text-white shadow-card hover:bg-ofrezco/90",
  neutral: "bg-ink text-white shadow-card hover:bg-ink/90",
  // `hover:bg-surface` was invisible: surface is #fafafa on a #fff card, and
  // the same color as the header behind ghost buttons.
  outline: "border border-line bg-card text-ink hover:border-ink/20 hover:bg-ink/5",
  ghost: "text-ink-soft hover:bg-ink/5 hover:text-ink",
  danger: "border border-line bg-card text-danger hover:bg-danger-soft",
};

const SIZES: Record<ButtonSize, string> = {
  sm: "h-9 px-3 text-sm",
  md: "h-11 px-5 text-sm",
  lg: "h-12 px-6 text-base",
};

/**
 * Button classes, to reuse on elements that aren't a `<button>`
 * (typically a `<Link>` that has to look like a button).
 */
export function buttonStyles({
  variant = "primary",
  size = "md",
  className,
}: {
  variant?: ButtonVariant;
  size?: ButtonSize;
  className?: string;
} = {}) {
  return cn(BASE, VARIANTS[variant], SIZES[size], className);
}

type ButtonProps = ComponentProps<"button"> & {
  variant?: ButtonVariant;
  size?: ButtonSize;
};

export function Button({
  variant,
  size,
  className,
  type = "button",
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={buttonStyles({ variant, size, className })}
      {...props}
    />
  );
}
