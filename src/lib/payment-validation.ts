import { formatIsoDate, isIsoDate } from "@/lib/date";
import { formatCurrency } from "@/lib/format";
import { parseWholeRupees } from "@/lib/money";
import {
  isPaymentMethod,
  isPaymentStatus,
} from "@/lib/payment-constants";
import type { IsoDate, PaymentMethod, PaymentStatus } from "@/types/rent";
import type {
  PaymentField,
  PaymentFieldErrors,
  PaymentFormValues,
} from "@/types/payments";

/**
 * Pure payment form validation.
 *
 * Shared by the Record Payment dialog (instant inline feedback) and the
 * server payment service (authoritative check). The server additionally
 * verifies that the obligation exists and that the amount does not exceed
 * its live outstanding balance.
 */

export const PAYMENT_REFERENCE_MAX_LENGTH = 64;
export const PAYMENT_NOTES_MAX_LENGTH = 240;

const MAX_FORM_VALUE_LENGTH = 320;
const REFERENCE_PATTERN = /^[A-Za-z0-9 ._/-]+$/;

export const PAYMENT_FIELD_ORDER: readonly PaymentField[] = [
  "obligationId",
  "amount",
  "method",
  "paidOn",
  "status",
  "transactionRef",
  "notes",
];

export interface ValidatedPaymentInput {
  obligationId: string;
  amount: number;
  method: PaymentMethod;
  paidOn: IsoDate;
  status: PaymentStatus;
  transactionRef: string | null;
  notes: string | null;
}

export type PaymentValidationResult =
  | { ok: true; data: ValidatedPaymentInput }
  | { ok: false; fieldErrors: PaymentFieldErrors };

export function emptyPaymentFormValues(
  defaults: Partial<PaymentFormValues> = {},
): PaymentFormValues {
  return {
    obligationId: "",
    amount: "",
    method: "UPI",
    paidOn: "",
    status: "paid",
    transactionRef: "",
    notes: "",
    ...defaults,
  };
}

/** Coerce untrusted input into string fields; unknown keys are dropped. */
export function sanitizePaymentFormValues(input: unknown): PaymentFormValues {
  const source =
    typeof input === "object" && input !== null
      ? (input as Record<string, unknown>)
      : {};
  const fallback = emptyPaymentFormValues();
  const read = (field: PaymentField): string => {
    const value = source[field];
    return typeof value === "string"
      ? value.slice(0, MAX_FORM_VALUE_LENGTH)
      : fallback[field];
  };

  return {
    obligationId: read("obligationId"),
    amount: read("amount"),
    method: read("method"),
    paidOn: read("paidOn"),
    status: read("status"),
    transactionRef: read("transactionRef"),
    notes: read("notes"),
  };
}

/** First field (in visual order) with an error, for focus management. */
export function getFirstPaymentErrorField(
  fieldErrors: PaymentFieldErrors,
): PaymentField | null {
  return (
    PAYMENT_FIELD_ORDER.find((field) => Boolean(fieldErrors[field])) ?? null
  );
}

export interface ValidatePaymentOptions {
  /** Reference "today" from the dataset; future payment dates are rejected. */
  asOfDate: IsoDate;
  /** Resident's joining date; payments before it are rejected. */
  minPaymentDate: IsoDate;
  /** Live outstanding balance for the chosen obligation. */
  outstandingAmount: number;
}

export function validatePaymentFormValues(
  values: PaymentFormValues,
  options: ValidatePaymentOptions,
): PaymentValidationResult {
  const errors: PaymentFieldErrors = {};

  // Obligation
  const obligationId = values.obligationId.trim();
  if (!obligationId) {
    errors.obligationId = "Select a rent obligation.";
  }

  // Amount
  const amountRaw = values.amount.trim();
  let amount: number | null = null;
  if (!amountRaw) {
    errors.amount = "Payment amount is required.";
  } else if (/^-\s*\d/.test(amountRaw) || /^−\s*\d/.test(amountRaw)) {
    errors.amount = "Payment amount can't be negative.";
  } else {
    amount = parseWholeRupees(amountRaw);
    if (amount === null) {
      errors.amount =
        "Enter the payment amount as a whole rupee amount, e.g. 2000.";
    } else if (amount < 1) {
      errors.amount = "Payment amount must be at least ₹1.";
    } else if (options.outstandingAmount <= 0) {
      errors.amount = "This obligation is already paid in full.";
    } else if (amount > options.outstandingAmount) {
      errors.amount = `Payment amount can't exceed the outstanding balance of ${formatCurrency(options.outstandingAmount)}.`;
    }
  }

  // Method
  const methodRaw = values.method.trim();
  const method = isPaymentMethod(methodRaw) ? methodRaw : null;
  if (!method) {
    errors.method = "Select a payment method.";
  }

  // Payment date
  const paidOn = values.paidOn.trim();
  if (!paidOn) {
    errors.paidOn = "Payment date is required.";
  } else if (!isIsoDate(paidOn)) {
    errors.paidOn = "Enter a valid payment date.";
  } else if (paidOn > options.asOfDate) {
    errors.paidOn = `Payment date can't be after ${formatIsoDate(options.asOfDate, "medium")}.`;
  } else if (paidOn < options.minPaymentDate) {
    errors.paidOn = `Payment date can't be before the resident's joining date (${formatIsoDate(options.minPaymentDate, "medium")}).`;
  }

  // Status
  const statusRaw = values.status.trim();
  const status = isPaymentStatus(statusRaw) ? statusRaw : null;
  if (!status) {
    errors.status = "Select a payment status.";
  }

  // Optional transaction reference
  const refRaw = values.transactionRef.trim();
  let transactionRef: string | null = null;
  if (refRaw) {
    if (refRaw.length > PAYMENT_REFERENCE_MAX_LENGTH) {
      errors.transactionRef = `Transaction reference must be ${PAYMENT_REFERENCE_MAX_LENGTH} characters or fewer.`;
    } else if (!REFERENCE_PATTERN.test(refRaw)) {
      errors.transactionRef =
        "Use letters, numbers, spaces, dots, hyphens, slashes or underscores only.";
    } else {
      transactionRef = refRaw;
    }
  }

  // Optional notes
  const notesRaw = values.notes.trim();
  let notes: string | null = null;
  if (notesRaw) {
    if (notesRaw.length > PAYMENT_NOTES_MAX_LENGTH) {
      errors.notes = `Notes must be ${PAYMENT_NOTES_MAX_LENGTH} characters or fewer.`;
    } else {
      notes = notesRaw;
    }
  }

  if (
    Object.keys(errors).length > 0 ||
    !obligationId ||
    amount === null ||
    !method ||
    !status
  ) {
    return { ok: false, fieldErrors: errors };
  }

  return {
    ok: true,
    data: {
      obligationId,
      amount,
      method,
      paidOn,
      status,
      transactionRef,
      notes,
    },
  };
}
