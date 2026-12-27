import { IndianRupee, UserCheck, UserX, Users } from "lucide-react";

import { StatCard } from "@/components/dashboard/StatCard";
import type { ResidentsSummary } from "@/types/residents";

export interface ResidentsSummaryCardsProps {
  summary: ResidentsSummary;
}

/** Headline resident counts and active rent roll for the Residents page. */
export function ResidentsSummaryCards({ summary }: ResidentsSummaryCardsProps) {
  const { total, active, inactive, totalMonthlyRent, totalMonthlyRentLabel } =
    summary;

  const totalHelper =
    total === 0
      ? "No resident records yet"
      : `${active} active · ${inactive} inactive`;
  const activeHelper =
    active === 0
      ? "Nobody is currently checked in"
      : `${active} of ${total} ${total === 1 ? "record" : "records"} active`;
  const inactiveHelper =
    inactive === 0
      ? "No residents have moved out"
      : "Moved out — history preserved";
  const rentHelper =
    active === 0
      ? "No active rent plans to total"
      : `Expected from ${active} active ${active === 1 ? "resident" : "residents"}`;

  return (
    <section
      aria-label="Resident summary"
      className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
    >
      <StatCard
        label="Total Residents"
        value={String(total)}
        icon={Users}
        tone="info"
        helper={totalHelper}
      />
      <StatCard
        label="Active Residents"
        value={String(active)}
        icon={UserCheck}
        tone="brand"
        helper={activeHelper}
      />
      <StatCard
        label="Inactive Residents"
        value={String(inactive)}
        icon={UserX}
        tone="warning"
        helper={inactiveHelper}
      />
      <StatCard
        label="Total Monthly Rent"
        value={totalMonthlyRentLabel}
        icon={IndianRupee}
        tone="brand"
        helper={rentHelper}
      />
      {totalMonthlyRent === 0 && active > 0 ? (
        <p className="sr-only">Active residents currently total zero monthly rent.</p>
      ) : null}
    </section>
  );
}
