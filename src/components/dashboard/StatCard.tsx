import type { LucideIcon } from "lucide-react";

import { cn } from "@/lib/utils";

export type StatTone = "brand" | "info" | "warning" | "danger";

const toneStyles: Record<
  StatTone,
  { icon: string; bar: string; dot: string }
> = {
  brand: {
    icon: "bg-brand-50 text-brand-600 ring-brand-600/10",
    bar: "bg-brand-600",
    dot: "bg-brand-500",
  },
  info: {
    icon: "bg-sky-50 text-sky-600 ring-sky-600/10",
    bar: "bg-sky-500",
    dot: "bg-sky-500",
  },
  warning: {
    icon: "bg-amber-50 text-amber-600 ring-amber-600/10",
    bar: "bg-amber-500",
    dot: "bg-amber-500",
  },
  danger: {
    icon: "bg-red-50 text-red-600 ring-red-600/10",
    bar: "bg-red-500",
    dot: "bg-red-500",
  },
};

export interface StatCardProps {
  label: string;
  /** Pre-formatted value, e.g. "₹1,84,500". Rendered with tabular numerals. */
  value: string;
  icon: LucideIcon;
  tone?: StatTone;
  helper: string;
  progress?: { label: string; percent: number };
}

export function StatCard({
  label,
  value,
  icon: Icon,
  tone = "brand",
  helper,
  progress,
}: StatCardProps) {
  const styles = toneStyles[tone];
  const percent = progress
    ? Math.min(100, Math.max(0, Math.round(progress.percent)))
    : 0;

  return (
    <article className="flex flex-col rounded-card border border-line bg-surface p-5 shadow-card">
      <div className="flex items-start justify-between gap-3">
        <p className="text-sm font-medium text-ink-muted">{label}</p>
        <span
          className={cn(
            "flex size-9 shrink-0 items-center justify-center rounded-lg ring-1 ring-inset",
            styles.icon,
          )}
        >
          <Icon className="size-[1.125rem]" strokeWidth={1.9} aria-hidden="true" />
        </span>
      </div>

      <p className="mt-2 text-[1.625rem] font-semibold leading-9 tracking-tight text-ink tabular-nums">
        {value}
      </p>

      {progress ? (
        <div className="mt-3.5">
          <div className="flex items-center justify-between gap-3 text-xs">
            <span className="text-ink-subtle">{progress.label}</span>
            <span className="font-medium text-ink-muted tabular-nums">
              {percent}%
            </span>
          </div>
          <div
            aria-hidden="true"
            className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-100"
          >
            <div
              className={cn("h-full rounded-full", styles.bar)}
              style={{ width: `${percent}%` }}
            />
          </div>
        </div>
      ) : null}

      <p className="mt-auto flex items-start gap-1.5 pt-3.5 text-xs leading-5 text-ink-subtle">
        <span
          aria-hidden="true"
          className={cn(
            "mt-[0.4375rem] size-1.5 shrink-0 rounded-full",
            styles.dot,
          )}
        />
        {helper}
      </p>
    </article>
  );
}
