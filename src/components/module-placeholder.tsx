import { Info, type LucideIcon } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";

export interface ModulePlaceholderProps {
  icon: LucideIcon;
  title: string;
  description: string;
  planned: string[];
}

/**
 * Honest preview shown on modules that are not implemented yet.
 * Replaced module by module as each feature is built.
 */
export function ModulePlaceholder({
  icon: Icon,
  title,
  description,
  planned,
}: ModulePlaceholderProps) {
  return (
    <Card className="mt-6">
      <div className="flex flex-col gap-6 p-6 sm:p-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
          <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-600 ring-1 ring-inset ring-brand-600/10">
            <Icon className="size-6" aria-hidden="true" />
          </div>
          <div className="min-w-0 space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-lg font-semibold tracking-tight text-ink">
                {title}
              </h2>
              <Badge variant="warning">In development</Badge>
            </div>
            <p className="max-w-2xl text-sm leading-6 text-ink-muted">
              {description}
            </p>
          </div>
        </div>

        <div className="rounded-xl border border-line bg-canvas p-5">
          <p className="text-xs font-semibold uppercase tracking-[0.08em] text-ink-subtle">
            What&apos;s planned
          </p>
          <ul className="mt-3.5 grid gap-x-6 gap-y-2.5 sm:grid-cols-2">
            {planned.map((item) => (
              <li
                key={item}
                className="flex items-start gap-2.5 text-sm leading-6 text-ink-muted"
              >
                <span
                  aria-hidden="true"
                  className="mt-[0.4375rem] flex size-2 shrink-0 items-center justify-center rounded-full bg-brand-500 ring-4 ring-brand-500/15"
                />
                {item}
              </li>
            ))}
          </ul>
        </div>

        <p className="flex items-start gap-2 text-xs leading-5 text-ink-subtle">
          <Info className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
          Layout preview only — no resident, rent or payment data is connected
          yet.
        </p>
      </div>
    </Card>
  );
}
