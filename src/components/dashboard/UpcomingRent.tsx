import { ArrowUpRight, CalendarClock } from "lucide-react";
import Link from "next/link";

import { Badge, type BadgeVariant } from "@/components/ui/Badge";
import {
  Card,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { formatCurrency, getInitials } from "@/lib/format";
import type { RentUrgency, UpcomingRentItem } from "@/types/dashboard";

const urgencyBadge: Record<RentUrgency, BadgeVariant> = {
  overdue: "danger",
  "due-soon": "warning",
  upcoming: "neutral",
};

export interface UpcomingRentProps {
  items: UpcomingRentItem[];
}

/** Rent due soonest first, with anything already overdue flagged clearly. */
export function UpcomingRent({ items }: UpcomingRentProps) {
  return (
    <Card className="flex h-full flex-col overflow-hidden">
      <CardHeader className="flex-row items-start justify-between gap-3 px-5">
        <div className="space-y-1">
          <CardTitle>Upcoming rent due</CardTitle>
          <CardDescription>
            Nearest due dates and anything already overdue.
          </CardDescription>
        </div>
        <Badge variant="outline">Demo</Badge>
      </CardHeader>

      {items.length === 0 ? (
        <EmptyState
          className="flex-1"
          icon={CalendarClock}
          title="Nothing due right now"
          description="Upcoming rent dues will appear here as their due dates approach."
        />
      ) : (
        <ul className="flex-1 divide-y divide-line">
          {items.map((item) => (
            <li
              key={item.id}
              className="flex items-center gap-3 px-5 py-3.5"
            >
              <span
                aria-hidden="true"
                className="flex size-9 shrink-0 items-center justify-center rounded-full bg-slate-100 text-xs font-semibold text-ink-muted ring-1 ring-inset ring-line"
              >
                {getInitials(item.residentName)}
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-ink">
                  {item.residentName}
                </p>
                <p className="mt-0.5 truncate text-xs text-ink-subtle">
                  Room {item.roomNumber} · Due {item.dueDateLabel}
                </p>
              </div>
              <div className="flex shrink-0 flex-col items-end gap-1">
                <p className="text-sm font-semibold text-ink tabular-nums">
                  {formatCurrency(item.amount)}
                </p>
                <Badge variant={urgencyBadge[item.urgency]}>
                  {item.timingLabel}
                </Badge>
              </div>
            </li>
          ))}
        </ul>
      )}

      <CardFooter className="justify-between px-5">
        <p className="text-xs text-ink-subtle">Sample schedule only</p>
        <Link
          href="/payments"
          className="inline-flex items-center gap-1 rounded text-xs font-medium text-brand-700 transition-colors hover:text-brand-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 focus-visible:ring-offset-2"
        >
          Rent &amp; payments
          <ArrowUpRight className="size-3.5" aria-hidden="true" />
        </Link>
      </CardFooter>
    </Card>
  );
}
