import type { Metadata } from "next";
import { BarChart3 } from "lucide-react";

import { ModulePlaceholder } from "@/components/module-placeholder";
import { PageHeader } from "@/components/ui/page-header";

export const metadata: Metadata = {
  title: "Reports",
};

export default function ReportsPage() {
  return (
    <>
      <PageHeader
        title="Reports"
        description="Understand your monthly rent collection and outstanding dues with simple, reliable reports."
      />
      <ModulePlaceholder
        icon={BarChart3}
        title="Monthly reports are on the way"
        description="Reports will turn your rent and payment records into month-by-month summaries of what was billed, collected and still pending."
        planned={[
          "Monthly collection summary",
          "Pending dues by resident",
          "Collection trend over time",
          "Exportable report data",
        ]}
      />
    </>
  );
}
