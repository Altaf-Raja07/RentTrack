import { CheckCircle2 } from "lucide-react";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/Card";
import { formatCurrency } from "@/lib/format";
import type { PaymentsSummary } from "@/types/payments";

export interface OutstandingRentCardProps {
  summary: PaymentsSummary;
  monthLabel: string;
  asOfDateLabel: string;
}

/**
 * Outstanding rent split into overdue and not-yet-due balances. Overdue uses
 * each obligation's due date compared with the demo as-of date.
 */
export function OutstandingRentCard({
  summary,
  monthLabel,
  asOfDateLabel,
}: OutstandingRentCardProps) {
  const notYetOverdue = Math.max(
    0,
    summary.totalOutstanding - summary.totalOverdue,
  );
  const fullyCollected =
    summary.obligationCount > 0 &&
    summary.totalOutstanding === 0 &&
    summary.totalBilled > 0;

  return (
    <Card className="flex h-full flex-col overflow-hidden">
      <CardHeader>
        <CardTitle>Outstanding rent</CardTitle>
        <CardDescription>
          Balances still to collect for {monthLabel}.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-1 flex-col gap-5">
        {fullyCollected ? (
          <div className="flex items-start gap-2.5 rounded-xl border border-brand-200 bg-brand-50/70 px-3.5 py-3 text-sm leading-5 text-brand-800">
            <CheckCircle2
              className="mt-0.5 size-4 shrink-0 text-brand-600"
              aria-hidden="true"
            />
            <p>
              Every obligation for {monthLabel} is fully paid. Nothing is
              outstanding.
            </p>
          </div>
        ) : null}

        <dl className="space-y-3.5">
          <div className="flex items-baseline justify-between gap-3">
            <dt className="text-sm text-ink-muted">Total outstanding</dt>
            <dd className="text-xl font-semibold tracking-tight text-ink tabular-nums">
              {summary.totalOutstandingLabel}
            </dd>
          </div>
          <div className="flex items-baseline justify-between gap-3 border-t border-line pt-3.5">
            <dt className="flex items-center gap-2 text-sm text-ink-muted">
              <span
                aria-hidden="true"
                className="size-2 rounded-full bg-red-500"
              />
              Overdue
            </dt>
            <dd className="text-sm font-semibold text-red-700 tabular-nums">
              {summary.totalOverdueLabel}
            </dd>
          </div>
          <div className="flex items-baseline justify-between gap-3">
            <dt className="flex items-center gap-2 text-sm text-ink-muted">
              <span
                aria-hidden="true"
                className="size-2 rounded-full bg-slate-300"
              />
              Not yet due
            </dt>
            <dd className="text-sm font-semibold text-ink tabular-nums">
              {formatCurrency(notYetOverdue)}
            </dd>
          </div>
        </dl>

        <p className="mt-auto border-t border-line pt-3.5 text-[0.6875rem] leading-5 text-ink-subtle">
          {summary.residentsWithOutstanding === 0
            ? `No resident has an unpaid balance for ${monthLabel}.`
            : `${summary.residentsWithOutstanding} ${
                summary.residentsWithOutstanding === 1 ? "resident has" : "residents have"
              } an unpaid balance${
                summary.overdueBalanceCount > 0
                  ? `, and ${summary.overdueBalanceCount} ${
                      summary.overdueBalanceCount === 1
                        ? "obligation is"
                        : "obligations are"
                    } past due as of ${asOfDateLabel}`
                  : `, none past due as of ${asOfDateLabel}`
              }.`}
        </p>
      </CardContent>
    </Card>
  );
}
