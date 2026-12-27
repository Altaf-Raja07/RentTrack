import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/Card";
import { cn } from "@/lib/utils";
import type { PaymentActivitySummary } from "@/types/payments";

export interface PaymentActivityCardProps {
  activity: PaymentActivitySummary;
  monthLabel: string;
}

const rows: readonly {
  key: "paid" | "pending" | "failed";
  label: string;
  helper: string;
  dot: string;
  amountTone: string;
}[] = [
  {
    key: "paid",
    label: "Paid",
    helper: "Received and verified",
    dot: "bg-brand-500",
    amountTone: "text-brand-700",
  },
  {
    key: "pending",
    label: "Pending",
    helper: "Awaiting settlement",
    dot: "bg-amber-500",
    amountTone: "text-amber-700",
  },
  {
    key: "failed",
    label: "Failed",
    helper: "Not received",
    dot: "bg-red-500",
    amountTone: "text-red-700",
  },
];

/**
 * Payment attempts recorded for the selected month's obligations, grouped by
 * status. Only the Paid row contributes to rent collected.
 */
export function PaymentActivityCard({
  activity,
  monthLabel,
}: PaymentActivityCardProps) {
  const values = {
    paid: { count: activity.paidCount, total: activity.paidTotalLabel },
    pending: { count: activity.pendingCount, total: activity.pendingTotalLabel },
    failed: { count: activity.failedCount, total: activity.failedTotalLabel },
  };

  return (
    <Card className="flex h-full flex-col overflow-hidden">
      <CardHeader>
        <CardTitle>Payment activity</CardTitle>
        <CardDescription>
          {activity.totalAttempts === 0
            ? `No payment attempts recorded for ${monthLabel} yet.`
            : `${activity.totalAttempts} payment ${
                activity.totalAttempts === 1 ? "attempt" : "attempts"
              } recorded for ${monthLabel}.`}
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-1 flex-col justify-between gap-5">
        <ul className="space-y-3.5">
          {rows.map((row) => {
            const value = values[row.key];
            return (
              <li key={row.key} className="flex items-start justify-between gap-3">
                <div className="flex min-w-0 items-start gap-2.5">
                  <span
                    aria-hidden="true"
                    className={cn(
                      "mt-1.5 size-2 shrink-0 rounded-full",
                      row.dot,
                    )}
                  />
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-ink">
                      {row.label}
                      <span className="ml-1.5 text-xs font-normal text-ink-subtle tabular-nums">
                        {value.count} {value.count === 1 ? "attempt" : "attempts"}
                      </span>
                    </p>
                    <p className="text-xs leading-5 text-ink-subtle">
                      {row.helper}
                    </p>
                  </div>
                </div>
                <span
                  className={cn(
                    "shrink-0 text-sm font-semibold tabular-nums",
                    value.count === 0 ? "text-ink-muted" : row.amountTone,
                  )}
                >
                  {value.total}
                </span>
              </li>
            );
          })}
        </ul>
        <p className="border-t border-line pt-3.5 text-[0.6875rem] leading-5 text-ink-subtle">
          Only paid, verified receipts count toward Rent Collected. Pending and
          failed attempts stay in history but never reduce an outstanding
          balance.
        </p>
      </CardContent>
    </Card>
  );
}
