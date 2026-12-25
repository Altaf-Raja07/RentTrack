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
  /** Selected reporting month, e.g. "December 2026". */
  selectedMonthLabel: string;
  /** Reference date the due statuses were calculated against. */
  asOfDateLabel: string;
}

/**
 * Unpaid rent for the selected month, earliest due date first. Statuses
 * (overdue / due soon / upcoming) are calculated from due dates and the
 * dataset's as-of date by the data service — never hardcoded here.
 */
export function UpcomingRent({
  items,
  selectedMonthLabel,
  asOfDateLabel,
}: UpcomingRentProps) {
  return (
    <Card className="flex h-full flex-col overflow-hidden">
      <CardHeader className="flex-row items-start justify-between gap-3 px-5">
        <div className="min-w-0 space-y-1">
          <CardTitle>Upcoming rent due</CardTitle>
          <CardDescription>
            Unpaid rent for {selectedMonthLabel}, ordered by due date.
          </CardDescription>
        </div>
        <Badge variant="outline">Demo</Badge>
      </CardHeader>

      {items.length === 0 ? (
        <EmptyState
          className="flex-1"
          icon={CalendarClock}
          title="Nothing due right now"
          description={`No unpaid rent is recorded for ${selectedMonthLabel}. New dues will appear here as they are added.`}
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
                <p className="break-words text-sm font-medium leading-5 text-ink">
                  {item.residentName}
                </p>
                <p className="mt-0.5 text-xs leading-5 text-ink-subtle">
                  Room {item.roomNumber} · Due {item.dueDateLabel}
                </p>
              </div>
              <div className="flex shrink-0 flex-col items-end gap-1">
                <p className="text-sm font-semibold text-ink tabular-nums">
                  {formatCurrency(item.amount)}
                </p>
                <Badge
                  variant={urgencyBadge[item.status]}
                  title={item.timingLabel}
                >
                  <span aria-hidden="true">{item.badgeLabel}</span>
                  <span className="sr-only">{item.timingLabel}</span>
                </Badge>
              </div>
            </li>
          ))}
        </ul>
      )}

      <CardFooter className="flex-wrap justify-between gap-y-2 px-5">
        <p className="text-xs text-ink-subtle">Status as of {asOfDateLabel}</p>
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
