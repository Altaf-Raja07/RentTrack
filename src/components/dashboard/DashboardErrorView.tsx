import { SectionError } from "@/components/dashboard/SectionError";

export interface DashboardErrorViewProps {
  message: string;
}

/**
 * Section-level error layout shown when the dashboard data service cannot
 * load data. Each dashboard section keeps its place and offers a retry.
 */
export function DashboardErrorView({ message }: DashboardErrorViewProps) {
  return (
    <div className="space-y-6">
      <SectionError title="Key metrics unavailable" message={message} />

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-5">
        <SectionError
          title="Monthly collection unavailable"
          message={message}
          className="xl:col-span-3"
        />
        <SectionError
          title="Upcoming rent unavailable"
          message={message}
          className="xl:col-span-2"
        />
      </div>

      <SectionError title="Recent payments unavailable" message={message} />
    </div>
  );
}
