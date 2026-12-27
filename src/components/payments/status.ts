import type { BadgeVariant } from "@/components/ui/Badge";
import type { ObligationStatus, PaymentStatus } from "@/types/rent";

/** Badge tones for centrally calculated obligation statuses. */
export const obligationStatusBadge: Record<ObligationStatus, BadgeVariant> = {
  paid: "success",
  "partially-paid": "info",
  pending: "warning",
  overdue: "danger",
};

/** Badge tones for recorded payment statuses. */
export const paymentStatusBadge: Record<PaymentStatus, BadgeVariant> = {
  paid: "success",
  pending: "warning",
  failed: "danger",
};
