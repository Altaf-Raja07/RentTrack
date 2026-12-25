import type { Metadata } from "next";
import { Wallet } from "lucide-react";

import { ModulePlaceholder } from "@/components/module-placeholder";
import { PageHeader } from "@/components/ui/page-header";

export const metadata: Metadata = {
  title: "Rent & Payments",
};

export default function RentPage() {
  return (
    <>
      <PageHeader
        title="Rent & Payments"
        description="Track monthly rent for every resident, record payments and spot overdue balances early."
      />
      <ModulePlaceholder
        icon={Wallet}
        title="Rent tracking is on the way"
        description="This module will hold your monthly rent records and received payments, with clear status for paid, partial and overdue rent."
        planned={[
          "Monthly rent records per resident",
          "Record full and partial payments",
          "Pending and overdue payment tracking",
          "WhatsApp payment reminders",
        ]}
      />
    </>
  );
}
