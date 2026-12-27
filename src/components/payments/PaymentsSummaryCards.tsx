import { Hourglass, ReceiptText, TriangleAlert, Wallet } from "lucide-react";

import { StatCard } from "@/components/dashboard/StatCard";
import type { PaymentsSummary } from "@/types/payments";

export interface PaymentsSummaryCardsProps {
  summary: PaymentsSummary;
  monthLabel: string;
  asOfDateLabel: string;
}

function countLabel(count: number, singular: string, plural = `${singular}s`) {
  return `${count} ${count === 1 ? singular : plural}`;
}

/**
 * Headline rent figures for the selected billing month, all derived from the
 * shared ledger. Collected counts settled payments only; pending and overdue
 * are outstanding balances split by due date.
 */
export function PaymentsSummaryCards({
  summary,
  monthLabel,
  asOfDateLabel,
}: PaymentsSummaryCardsProps) {
  const hasBilled = summary.totalBilled > 0;

  const billedHelper = hasBilled
    ? `${countLabel(summary.obligationCount, "rent obligation")} for ${monthLabel}`
    : `No rent has been billed for ${monthLabel} yet`;

  const collectedProgress =
    summary.collectionRatePercent !== null
      ? {
          label: "Collection rate",
          percent: summary.collectionRatePercent,
        }
      : undefined;

  const collectedHelper = hasBilled
    ? `Out of ${summary.totalBilledLabel} billed for ${monthLabel}`
    : `Nothing collected for ${monthLabel} yet`;

  const outstandingPeople = summary.residentsWithOutstanding;
  const pendingHelper =
    outstandingPeople === 0
      ? `No outstanding rent for ${monthLabel}`
      : `${countLabel(outstandingPeople, "resident")} ${
          outstandingPeople === 1 ? "has" : "have"
        } an outstanding balance`;

  const overdueHelper =
    summary.overdueBalanceCount === 0
      ? `No overdue rent for ${monthLabel}`
      : `${countLabel(summary.overdueBalanceCount, "obligation")} past due as of ${asOfDateLabel}`;

  return (
    <section
      aria-label="Rent summary"
      className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
    >
      <StatCard
        label="Total Rent Billed"
        value={summary.totalBilledLabel}
        icon={ReceiptText}
        tone="info"
        helper={billedHelper}
      />
      <StatCard
        label="Rent Collected"
        value={summary.totalCollectedLabel}
        icon={Wallet}
        tone="brand"
        progress={collectedProgress}
        helper={collectedHelper}
      />
      <StatCard
        label="Pending Rent"
        value={summary.totalOutstandingLabel}
        icon={Hourglass}
        tone="warning"
        helper={pendingHelper}
      />
      <StatCard
        label="Overdue Rent"
        value={summary.totalOverdueLabel}
        icon={TriangleAlert}
        tone="danger"
        helper={overdueHelper}
      />
    </section>
  );
}
