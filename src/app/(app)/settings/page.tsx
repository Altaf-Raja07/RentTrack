import type { Metadata } from "next";
import { Settings } from "lucide-react";

import { ModulePlaceholder } from "@/components/ModulePlaceholder";
import { PageHeader } from "@/components/ui/PageHeader";

export const metadata: Metadata = {
  title: "Settings",
};

export default function SettingsPage() {
  return (
    <>
      <PageHeader
        title="Settings"
        description="Configure your PG profile, rent defaults and reminder preferences."
      />
      <ModulePlaceholder
        icon={Settings}
        title="Settings are on the way"
        description="This is where you'll manage your PG details, default rent settings and how payment reminders behave."
        planned={[
          "PG profile and contact details",
          "Default monthly rent settings",
          "WhatsApp reminder preferences",
        ]}
      />
    </>
  );
}
