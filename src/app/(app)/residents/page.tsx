import type { Metadata } from "next";
import { Users } from "lucide-react";

import { ModulePlaceholder } from "@/components/ModulePlaceholder";
import { PageHeader } from "@/components/ui/PageHeader";

export const metadata: Metadata = {
  title: "Residents",
};

export default function ResidentsPage() {
  return (
    <>
      <PageHeader
        title="Residents"
        description="Keep every resident's details, room and rent plan in one organised place."
      />
      <ModulePlaceholder
        icon={Users}
        title="Resident management is on the way"
        description="Soon you'll be able to add residents, assign rooms and keep contact details up to date — no more scattered notebooks or spreadsheets. Only the dashboard preview uses demo data right now."
        planned={[
          "Add and edit resident profiles",
          "Room and bed assignments",
          "Search and filter residents",
          "Move-in, move-out and active status",
        ]}
      />
    </>
  );
}
