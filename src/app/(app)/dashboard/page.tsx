import type { Metadata } from "next";
import { Info } from "lucide-react";
import { Suspense } from "react";

import { DashboardErrorView } from "@/components/dashboard/DashboardErrorView";
import { DashboardSections } from "@/components/dashboard/DashboardSections";
import { DashboardPageSkeleton } from "@/components/dashboard/DashboardSkeleton";
import { MonthSelector } from "@/components/dashboard/MonthSelector";
import { PageHeader } from "@/components/ui/PageHeader";
import { getDashboardData } from "@/lib/dashboard-service";
import {
  firstSearchParamValue,
  type SearchParamsPromise,
} from "@/lib/search-params";

export const metadata: Metadata = {
  title: "Overview",
};

function DemoDataNotice() {
  return (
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
        rent and payments are shown for preview only — nothing on this page is
        a real payment record.
      </p>
    </div>
  );
}

/**
 * Reads the requested month from the URL and loads one dashboard snapshot per
 * request. The header picker and every section render from that single
 * snapshot, so there is one data-source call and no duplicated calculations.
 */
async function DashboardPageContent({
  searchParams,
}: {
  searchParams: SearchParamsPromise;
}) {
  const params = await searchParams;
  const requestedMonth = firstSearchParamValue(params.month);
  const result = await getDashboardData(requestedMonth);

  const hasMonthOptions =
    result.status === "ready" && result.data.availableMonths.length > 0;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Good morning, Admin."
        description="Here's what's happening with your PG today."
        actions={
          hasMonthOptions ? (
            <MonthSelector
              months={result.data.availableMonths}
              selectedMonth={result.data.selectedMonth}
            />
          ) : undefined
        }
      />

      <DemoDataNotice />

      {result.status === "error" ? (
        <DashboardErrorView message={result.message} />
      ) : (
        <DashboardSections snapshot={result.data} />
      )}
    </div>
  );
}

export default function DashboardPage({
  searchParams,
}: PageProps<"/dashboard">) {
  return (
    <Suspense fallback={<DashboardPageSkeleton />}>
      <DashboardPageContent searchParams={searchParams} />
    </Suspense>
  );
}
