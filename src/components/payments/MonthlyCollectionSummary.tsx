import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/Card";
import type { PaymentsSummary } from "@/types/payments";

export interface MonthlyCollectionSummaryProps {
  summary: PaymentsSummary;
  monthLabel: string;
  asOfDateLabel: string;
}

function countLabel(count: number, singular: string) {
  return `${count} ${count === 1 ? singular : `${singular}s`}`;
}

/**
 * Collection rate and status breakdown for the selected month. Every figure
 * comes from the server snapshot's shared-ledger summary.
 */
export function MonthlyCollectionSummary({
  summary,
  monthLabel,
  asOfDateLabel,
}: MonthlyCollectionSummaryProps) {
  const rate = summary.collectionRatePercent;
  const clampedRate = rate === null ? 0 : Math.min(100, Math.max(0, rate));

  return (
    <Card className="flex h-full flex-col overflow-hidden">
      <CardHeader>
        <CardTitle>Monthly collection summary</CardTitle>
        <CardDescription>
          {monthLabel} rent position as of {asOfDateLabel}.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-1 flex-col gap-5">
        <div>
          <div className="flex flex-wrap items-end justify-between gap-2">
            <div>
              <p className="text-xs font-medium text-ink-subtle">
                Collection rate
              </p>
              <p className="mt-1 text-2xl font-semibold tracking-tight text-ink tabular-nums">
                {rate === null ? "—" : `${rate}%`}
              </p>
            </div>
            <p className="text-right text-xs leading-5 text-ink-muted">
              <span className="font-medium text-ink tabular-nums">
                {summary.totalCollectedLabel}
              </span>{" "}
              collected
              <br />
              of{" "}
              <span className="font-medium text-ink tabular-nums">
                {summary.totalBilledLabel}
              </span>{" "}
              billed
            </p>
          </div>
          <div
            role="progressbar"
            aria-label={`Collection rate for ${monthLabel}`}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={clampedRate}
            aria-valuetext={
              rate === null ? "Nothing billed" : `${rate}% collected`
            }
            className="mt-3 h-2 w-full overflow-hidden rounded-full bg-slate-100"
          >
            <div
              className="h-full rounded-full bg-brand-600"
              style={{ width: `${clampedRate}%` }}
            />
          </div>
        </div>

        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.08em] text-ink-subtle">
            Obligations by status
          </p>
          <ul className="mt-2 divide-y divide-line border-y border-line">
            {summary.statusBreakdown.map((item) => (
              <li
                key={item.status}
                className="flex items-center justify-between gap-3 py-2.5 text-sm"
              >
                <span className="flex min-w-0 items-center gap-2">
                  <span className="font-medium text-ink">{item.label}</span>
                  <span className="text-xs text-ink-subtle tabular-nums">
                    {countLabel(item.count, "obligation")}
                  </span>
                </span>
                <span className="shrink-0 font-medium text-ink tabular-nums">
                  {item.amountLabel}
                </span>
              </li>
            ))}
          </ul>
          {summary.statusBreakdown[0] ? (
            <p className="mt-2.5 text-[0.6875rem] leading-5 text-ink-subtle">
              Paid rows show rent collected; other rows show the balance still
              outstanding.
            </p>
          ) : null}
        </div>
      </CardContent>
    </Card>
  );
}
