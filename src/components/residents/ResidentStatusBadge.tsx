import { Badge } from "@/components/ui/Badge";
import type { ResidentStatus } from "@/types/rent";

export interface ResidentStatusBadgeProps {
  status: ResidentStatus;
  /** e.g. "25 Dec 2026" — included in the tooltip for inactive residents. */
  movedOutOnLabel?: string | null;
  className?: string;
}

/** Occupancy badge: emerald for active residents, neutral for moved out. */
export function ResidentStatusBadge({
  status,
  movedOutOnLabel,
  className,
}: ResidentStatusBadgeProps) {
  if (status === "active") {
    return (
      <Badge
        variant="success"
        className={className}
        title="Currently living in the PG"
      >
        <span
          aria-hidden="true"
          className="size-1.5 rounded-full bg-brand-500"
        />
        Active
      </Badge>
    );
  }

  return (
    <Badge
      variant="neutral"
      className={className}
      title={
        movedOutOnLabel ? `Moved out on ${movedOutOnLabel}` : "Moved out"
      }
    >
      <span aria-hidden="true" className="size-1.5 rounded-full bg-slate-400" />
      Inactive
    </Badge>
  );
}
