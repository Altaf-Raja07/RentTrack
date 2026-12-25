import type { Metadata } from "next";
import { MessageCircle } from "lucide-react";

import { ModulePlaceholder } from "@/components/ModulePlaceholder";
import { PageHeader } from "@/components/ui/PageHeader";

export const metadata: Metadata = {
  title: "Reminders",
};

export default function RemindersPage() {
  return (
    <>
      <PageHeader
        title="Reminders"
        description="Follow up on pending rent with ready-to-send WhatsApp payment reminders."
      />
      <ModulePlaceholder
        icon={MessageCircle}
        title="WhatsApp reminders are on the way"
        description="Soon you'll be able to nudge residents about pending and overdue rent with polite, ready-to-send WhatsApp messages — without typing every reminder by hand."
        planned={[
          "Ready-to-send WhatsApp reminder messages",
          "Personalised dues summary per resident",
          "Review each reminder before it is sent",
          "Reminder history for every resident",
        ]}
      />
    </>
  );
}
