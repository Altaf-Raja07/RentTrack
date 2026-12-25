import type { Metadata } from "next";
import { Wallet } from "lucide-react";

import { ModulePlaceholder } from "@/components/ModulePlaceholder";
import { PageHeader } from "@/components/ui/PageHeader";

export const metadata: Metadata = {
  title: "Rent & Payments",
};

export default function PaymentsPage() {
  return (
    <>
      <PageHeader
        title="Rent & Payments"
        description="Track monthly rent for every resident, record payments and spot overdue balances early."
      />
      <ModulePlaceholder
        icon={Wallet}
        title="Rent & payment tracking is on the way"
        description="The dashboard currently runs on clearly labelled demo data. This module will hold your monthly rent records and received payments, with clear status for paid, partial and overdue rent."
        planned={[
          "Monthly rent records for every resident",
          "Record full and partial rent payments",
          "Track pending and overdue balances",
          "Link each payment to a resident",
        ]}
      />
    </>
  );
}
