import { Hourglass, TriangleAlert, Users, Wallet } from "lucide-react";

import { CollectionChart } from "@/components/dashboard/CollectionChart";
import { RecentPayments } from "@/components/dashboard/RecentPayments";
import { StatCard } from "@/components/dashboard/StatCard";
import { UpcomingRent } from "@/components/dashboard/UpcomingRent";
import { formatCurrency } from "@/lib/format";
import type { DashboardSnapshot } from "@/types/dashboard";

function countLabel(count: number, singular: string, plural = `${singular}s`) {
  return `${count} ${count === 1 ? singular : plural}`;
}

export interface DashboardSectionsProps {
  /** Derived dashboard view model for the selected reporting month. */
  snapshot: DashboardSnapshot;
}

/**
 * Presentational dashboard sections. Every number, label and status comes
 * from the snapshot built by the data service — nothing is recalculated or
 * hardcoded here.
 */
export function DashboardSections({ snapshot }: DashboardSectionsProps) {
  const { stats } = snapshot;
  const monthLabel = snapshot.selectedMonthLabel;

  const residentsHelper =
    stats.newResidentsThisMonth === 0
      ? `No new residents joined in ${monthLabel}`
      : `${countLabel(stats.newResidentsThisMonth, "new resident")} joined in ${monthLabel}`;

  const hasBilledRent = stats.rentBilled > 0;
  const collectedHelper = hasBilledRent
    ? `Out of ${formatCurrency(stats.rentBilled)} billed for ${monthLabel}`
    : `No rent has been billed for ${monthLabel} yet`;
  const collectionProgress =
    stats.collectionRatePercent !== null
      ? {
          label: `${snapshot.selectedMonthShortLabel} collection`,
          percent: stats.collectionRatePercent,
        }
      : undefined;

  const pendingHelper =
    stats.residentsPending === 0
      ? `No pending rent for ${monthLabel}`
      : `${countLabel(stats.residentsPending, "resident")} ${
          stats.residentsPending === 1 ? "is" : "are"
        } yet to pay for ${monthLabel}`;

  const overdueHelper =
    stats.overdueCount === 0
      ? `No overdue payments for ${monthLabel}`
      : `${countLabel(stats.overdueCount, "payment")} ${
          stats.overdueCount === 1 ? "is" : "are"
        } past ${
          stats.overdueCount === 1 ? "its" : "their"
        } due date as of ${snapshot.asOfDateLabel}`;

  return (
    <div className="space-y-6">
      <p role="status" aria-live="polite" className="sr-only">
        Showing {monthLabel} data as of {snapshot.asOfDateLabel}.
      </p>

      <section
        aria-label="Key metrics"
        className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
      >
        <StatCard
          label="Total Residents"
          value={String(stats.totalResidents)}
          icon={Users}
          tone="info"
          helper={residentsHelper}
        />
        <StatCard
          label="Rent Collected"
          value={formatCurrency(stats.rentCollected)}
          icon={Wallet}
          tone="brand"
          progress={collectionProgress}
          helper={collectedHelper}
        />
        <StatCard
          label="Pending Rent"
          value={formatCurrency(stats.rentPending)}
          icon={Hourglass}
          tone="warning"
          helper={pendingHelper}
        />
        <StatCard
          label="Overdue Payments"
          value={formatCurrency(stats.overdueAmount)}
          icon={TriangleAlert}
          tone="danger"
          helper={overdueHelper}
        />
      </section>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-5">
        <div className="min-w-0 xl:col-span-3">
          <CollectionChart
            data={snapshot.monthlyCollection}
            selectedMonthLabel={monthLabel}
            summary={{
              collected: stats.rentCollected,
              pending: stats.rentPending,
              billed: stats.rentBilled,
            }}
          />
        </div>
        <div className="min-w-0 xl:col-span-2">
          <UpcomingRent
            items={snapshot.upcomingRent}
            selectedMonthLabel={monthLabel}
            asOfDateLabel={snapshot.asOfDateLabel}
          />
        </div>
      </div>

      <RecentPayments
        payments={snapshot.recentPayments}
        monthLabel={monthLabel}
      />
    </div>
  );
}
