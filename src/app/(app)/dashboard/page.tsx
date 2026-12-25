import type { Metadata } from "next";
import { LayoutDashboard } from "lucide-react";

import { ModulePlaceholder } from "@/components/module-placeholder";
import { PageHeader } from "@/components/ui/page-header";

export const metadata: Metadata = {
  title: "Dashboard",
};

export default function DashboardPage() {
  return (
    <>
      <PageHeader
        title="Dashboard"
        description="A clear view of your PG's rent collection, pending dues and occupancy."
      />
      <ModulePlaceholder
        icon={LayoutDashboard}
        title="Dashboard overview is on the way"
        description="The dashboard is the next module in the rollout. It will bring your monthly collection, pending rent and resident activity into one calm, glanceable view."
        planned={[
          "Total rent collected this month",
          "Pending and overdue rent at a glance",
          "Monthly collection trend chart",
          "Recent payments and quick actions",
        ]}
      />
    </>
  );
}
