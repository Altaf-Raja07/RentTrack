import { cn } from "@/lib/utils";
import type { ResidentStatus } from "@/types/rent";

export interface ResidentAvatarProps {
  initials: string;
  status?: ResidentStatus;
  size?: "md" | "lg";
  className?: string;
}

/** Decorative initials avatar; the resident's name is always shown next to it. */
export function ResidentAvatar({
  initials,
  status = "active",
  size = "md",
  className,
}: ResidentAvatarProps) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "flex shrink-0 items-center justify-center rounded-full font-semibold ring-1 ring-inset",
        size === "lg" ? "size-14 text-base" : "size-9 text-xs",
        status === "active"
          ? "bg-brand-50 text-brand-700 ring-brand-600/15"
          : "bg-slate-100 text-ink-muted ring-line",
        className,
      )}
    >
      {initials}
    </span>
  );
}
