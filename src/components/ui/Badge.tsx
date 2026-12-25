import type { HTMLAttributes } from "react";

import { cn } from "@/lib/utils";

const variantStyles = {
  neutral: "bg-slate-100 text-slate-700 ring-slate-500/15",
  success: "bg-brand-50 text-brand-700 ring-brand-600/20",
  warning: "bg-amber-50 text-amber-700 ring-amber-600/20",
  danger: "bg-red-50 text-red-700 ring-red-600/20",
  info: "bg-sky-50 text-sky-700 ring-sky-600/20",
  outline: "bg-white text-ink-muted ring-line",
} as const;

export type BadgeVariant = keyof typeof variantStyles;

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant;
}

export function Badge({
  variant = "neutral",
  className,
  ...props
}: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset",
        variantStyles[variant],
        className,
      )}
      {...props}
    />
  );
}
