import type {
  ObligationStatus,
  PaymentMethod,
  PaymentStatus,
} from "@/types/rent";

/**
 * Shared labels and runtime guards for payment methods and financial
 * statuses. Calculations, validation and UI all read from here so wording
 * never drifts between pages.
 */

/** Payment methods accepted when recording a payment/attempt. */
export const PAYMENT_METHODS: readonly PaymentMethod[] = [
  "Cash",
  "UPI",
  "Bank Transfer",
  "Other",
];

export const PAYMENT_METHOD_LABELS: Record<PaymentMethod, string> = {
  Cash: "Cash",
  UPI: "UPI",
  "Bank Transfer": "Bank Transfer",
  Other: "Other",
};

export function isPaymentMethod(value: unknown): value is PaymentMethod {
  return (
    typeof value === "string" &&
    (PAYMENT_METHODS as readonly string[]).includes(value)
  );
}

export const PAYMENT_STATUSES: readonly PaymentStatus[] = [
  "paid",
  "pending",
  "failed",
];

export const PAYMENT_STATUS_LABELS: Record<PaymentStatus, string> = {
  paid: "Paid",
  pending: "Pending",
  failed: "Failed",
};

export function isPaymentStatus(value: unknown): value is PaymentStatus {
  return (
    typeof value === "string" &&
    (PAYMENT_STATUSES as readonly string[]).includes(value)
  );
}

/** Order used for obligation status breakdowns and status option lists. */
export const OBLIGATION_STATUSES: readonly ObligationStatus[] = [
  "paid",
  "partially-paid",
  "pending",
  "overdue",
];

export const OBLIGATION_STATUS_LABELS: Record<ObligationStatus, string> = {
  paid: "Paid",
  "partially-paid": "Partially paid",
  pending: "Pending",
  overdue: "Overdue",
};
