import type { Metadata } from "next";
import {
  Hourglass,
  Info,
  TriangleAlert,
  Users,
  Wallet,
} from "lucide-react";

import { CollectionChart } from "@/components/dashboard/CollectionChart";
import { RecentPayments } from "@/components/dashboard/RecentPayments";
import { StatCard } from "@/components/dashboard/StatCard";
import { UpcomingRent } from "@/components/dashboard/UpcomingRent";
import { PageHeader } from "@/components/ui/PageHeader";
import { demoDashboard } from "@/lib/demo-data";
import { formatCurrency } from "@/lib/format";

export const metadata: Metadata = {
  title: "Overview",
};

export default function DashboardPage() {
  const { stats } = demoDashboard;
  const collectionPercent = Math.round(
    (stats.rentCollected / stats.rentBilled) * 100,
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title="Good morning, Admin."
        description="Here's what's happening with your PG today."
      />

      <div
        role="note"
        className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50/70 px-4 py-3"
      >
        <Info
          className="mt-0.5 size-4 shrink-0 text-amber-600"
          aria-hidden="true"
        />
        <p className="text-sm leading-6 text-amber-900">
          <span className="font-semibold">Demo data.</span> Sample residents,
          rent and payments are shown for preview only — nothing on this page
          is a real payment record.
        </p>
      </div>

      <section
        aria-label="Key metrics"
        className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
      >
        <StatCard
          label="Total Residents"
          value={String(stats.totalResidents)}
          icon={Users}
          tone="info"
          helper={`${stats.newResidentsThisMonth} new residents joined this month`}
        />
        <StatCard
          label="Rent Collected"
          value={formatCurrency(stats.rentCollected)}
          icon={Wallet}
          tone="brand"
          progress={{
            label: "December collection",
            percent: collectionPercent,
          }}
          helper={`Out of ${formatCurrency(stats.rentBilled)} billed for December`}
        />
        <StatCard
          label="Pending Rent"
          value={formatCurrency(stats.rentPending)}
          icon={Hourglass}
          tone="warning"
          helper={`${stats.residentsPending} residents are yet to pay this month`}
        />
        <StatCard
          label="Overdue Payments"
          value={formatCurrency(stats.overdueAmount)}
          icon={TriangleAlert}
          tone="danger"
          helper={`${stats.overdueCount} payments are past their due date`}
        />
      </section>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-5">
        <div className="min-w-0 xl:col-span-3">
          <CollectionChart data={demoDashboard.monthlyCollection} />
        </div>
        <div className="min-w-0 xl:col-span-2">
          <UpcomingRent items={demoDashboard.upcomingRent} />
        </div>
      </div>

      <RecentPayments payments={demoDashboard.recentPayments} />
    </div>
  );
}
