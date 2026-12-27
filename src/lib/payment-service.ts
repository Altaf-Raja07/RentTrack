import { formatBillingMonth, isBillingMonth } from "@/lib/date";
import { formatCurrency } from "@/lib/format";
import {
  buildPaymentsOverviewSnapshot,
  buildRentGenerationPreview,
  isGenerationMonthAllowed,
} from "@/lib/payment-calculations";
import { PAYMENT_STATUS_LABELS } from "@/lib/payment-constants";
import {
  sanitizePaymentFormValues,
  validatePaymentFormValues,
} from "@/lib/payment-validation";
import {
  DEFAULT_OBLIGATIONS_SORT,
  isObligationStatusFilter,
  isObligationsSortKey,
} from "@/lib/payments-url";
import { calculateObligationBalances, getObligationStatus } from "@/lib/rent-ledger";
import { rentRepository } from "@/lib/rent-repository";
import { firstSearchParamValue, type SearchParamsRecord } from "@/lib/search-params";
import type {
  ObligationStatusFilter,
  PaymentMutationResult,
  PaymentsOverviewSnapshot,
  PaymentsQuery,
  RentGenerationPreviewResult,
  RentGenerationResult,
} from "@/types/payments";
import type { RentObligation } from "@/types/rent";

/**
 * Rent & Payments service — the only entry point server components and
 * server actions use for rent reads and writes.
 *
 * Reads build view models from the shared demo store via `rentRepository`.
 * Writes re-validate untrusted input and enforce every financial integrity
 * rule (no duplicate bill per resident/month, no payment without a real
 * obligation, no overpayment, only `paid` receipts reduce a balance, history
 * is never rewritten) before the repository persists the record.
 */

export const PAYMENTS_OVERVIEW_ERROR_MESSAGE =
  "We couldn't load rent and payment records right now. Please try again.";
const PAYMENT_RECORD_ERROR_MESSAGE =
  "Something went wrong while recording this payment. Please try again.";
const RENT_GENERATION_ERROR_MESSAGE =
  "Something went wrong while generating rent obligations. Please try again.";

const QUERY_MAX_LENGTH = 80;

export type PaymentsOverviewResult =
  | { status: "ready"; data: PaymentsOverviewSnapshot }
  | { status: "error"; message: string };

/** Read Rent & Payments table/filter/sort/page controls from the URL. */
export function parsePaymentsQuery(params: SearchParamsRecord): PaymentsQuery {
  const rawMonth = firstSearchParamValue(params.month);
  const requestedMonth =
    rawMonth && isBillingMonth(rawMonth) ? rawMonth : null;

  const rawQuery = firstSearchParamValue(params.q) ?? "";
  const query = rawQuery.trim().slice(0, QUERY_MAX_LENGTH);

  const rawStatus = firstSearchParamValue(params.status);
  const status: ObligationStatusFilter = isObligationStatusFilter(rawStatus)
    ? rawStatus
    : "all";

  const rawSort = firstSearchParamValue(params.sort);
  const sort = isObligationsSortKey(rawSort)
    ? rawSort
    : DEFAULT_OBLIGATIONS_SORT;

  const rawPage = firstSearchParamValue(params.page);
  const parsedPage = rawPage && /^\d+$/.test(rawPage) ? Number(rawPage) : 1;
  const page =
    Number.isSafeInteger(parsedPage) && parsedPage > 0 ? parsedPage : 1;

  return {
    requestedMonth,
    query,
    status,
    sort,
    page,
  };
}

/** Load one complete Rent & Payments snapshot for a request. */
export async function getPaymentsOverviewData(
  query: PaymentsQuery,
): Promise<PaymentsOverviewResult> {
  try {
    const dataset = await rentRepository.fetchDataset();
    return {
      status: "ready",
      data: buildPaymentsOverviewSnapshot(dataset, query),
    };
  } catch (error) {
    console.error("[payments] Failed to load payments overview:", error);
    return { status: "error", message: PAYMENTS_OVERVIEW_ERROR_MESSAGE };
  }
}

/**
 * Preview the obligations that generating `month` would add. Read-only, so
 * the owner can review the list, count and total before confirming.
 */
export async function getRentGenerationPreview(
  month: unknown,
): Promise<RentGenerationPreviewResult> {
  try {
    const dataset = await rentRepository.fetchDataset();
    if (!isGenerationMonthAllowed(dataset, month)) {
      return {
        ok: false,
        message: "Choose a valid billing month to generate rent for.",
      };
    }
    return {
      ok: true,
      preview: buildRentGenerationPreview(dataset, month),
    };
  } catch (error) {
    console.error("[payments] Failed to preview rent generation:", error);
    return {
      ok: false,
      message: "We couldn't prepare the rent preview right now. Please try again.",
    };
  }
}

/**
 * Create monthly rent obligations for active residents who do not already
 * have one for the selected billing month.
 *
 * - The preview is rebuilt server-side at confirmation time; the client's
 *   list is never trusted.
 * - Existing obligations are never modified, overwritten or regenerated.
 * - Inactive residents and residents who had not joined by the end of the
 *   month are skipped.
 * - Each new obligation uses the resident's current monthly rent.
 */
export async function generateRentObligations(
  month: unknown,
): Promise<RentGenerationResult> {
  try {
    const dataset = await rentRepository.fetchDataset();
    if (!isGenerationMonthAllowed(dataset, month)) {
      return {
        ok: false,
        code: "validation",
        message: "Choose a valid billing month to generate rent for.",
      };
    }

    const monthLabel = formatBillingMonth(month, "long");
    const preview = buildRentGenerationPreview(dataset, month);

    if (preview.items.length === 0) {
      let reason = "Nothing new was generated.";
      if (preview.skipped.alreadyBilled > 0) {
        reason =
          "Every active resident already has a rent obligation for this month. Existing bills were left untouched.";
      } else if (preview.skipped.inactive > 0) {
        reason =
          "There are no active residents left to bill for this month. Inactive residents are never billed.";
      } else if (preview.skipped.notYetJoined > 0) {
        reason =
          "No residents had joined by this month, so there is no rent to bill.";
      }
      return { ok: false, code: "validation", message: reason };
    }

    const now = new Date().toISOString();
    const existingIds = new Set(
      dataset.rentObligations.map((obligation) => obligation.id),
    );
    const obligations: RentObligation[] = preview.items.map((item) => {
      const baseId = `obl-${month}-${item.residentId}`;
      const id = existingIds.has(baseId)
        ? `obl-${month}-${item.residentId}-${crypto.randomUUID().slice(0, 8)}`
        : baseId;
      existingIds.add(id);
      return {
        id,
        residentId: item.residentId,
        billingMonth: month,
        amountDue: item.monthlyRent,
        dueDate: item.dueDate,
        createdAt: now,
      };
    });

    await rentRepository.addRentObligations(obligations);

    return {
      ok: true,
      month,
      monthLabel,
      createdCount: obligations.length,
      totalAmount: preview.totalAmount,
      totalAmountLabel: formatCurrency(preview.totalAmount),
    };
  } catch (error) {
    console.error("[payments] Failed to generate rent obligations:", error);
    return { ok: false, code: "unexpected", message: RENT_GENERATION_ERROR_MESSAGE };
  }
}

/**
 * Record one rent payment or attempt against an existing obligation.
 *
 * Every rule is enforced here on the server, regardless of what the client
 * checked:
 * 1. The obligation must exist and its resident must exist.
 * 2. Amount must be a positive whole-rupee integer and cannot exceed the
 *    live outstanding balance (partial payments are allowed; overpaying is
 *    not).
 * 3. Payment method and status must be one of the supported values.
 * 4. Payment date cannot be in the future (relative to the dataset as-of date)
 *    or before the resident's joining date.
 * 5. Only `paid` receipts reduce the balance. `pending` and `failed` attempts
 *    are stored for history and leave the outstanding balance unchanged.
 * 6. A fully paid obligation has no outstanding balance, so no further
 *    payment or attempt can be attached to it — it can never revert to
 *    pending/overdue.
 */
export async function recordPayment(
  rawValues: unknown,
): Promise<PaymentMutationResult> {
  try {
    const dataset = await rentRepository.fetchDataset();
    const values = sanitizePaymentFormValues(rawValues);
    const obligationId = values.obligationId.trim();

    const obligation = obligationId
      ? dataset.rentObligations.find((item) => item.id === obligationId)
      : undefined;
    if (!obligation) {
      return {
        ok: false,
        code: "validation",
        message: "Please fix the highlighted fields and try again.",
        fieldErrors: {
          obligationId: obligationId
            ? "This rent obligation no longer exists. Refresh and choose another."
            : "Select a rent obligation.",
        },
      };
    }

    const resident = dataset.residents.find(
      (item) => item.id === obligation.residentId,
    );
    if (!resident) {
      return {
        ok: false,
        code: "not-found",
        message:
          "The resident linked to this rent obligation no longer exists. Refresh the page and try again.",
      };
    }

    const balances = calculateObligationBalances(
      dataset.rentObligations,
      dataset.payments,
    );
    const balance = balances.get(obligation.id) ?? {
      amountDue: obligation.amountDue,
      amountPaid: 0,
      outstanding: obligation.amountDue,
    };

    const validation = validatePaymentFormValues(values, {
      asOfDate: dataset.asOfDate,
      minPaymentDate: resident.joinedOn,
      outstandingAmount: balance.outstanding,
    });

    if (!validation.ok) {
      return {
        ok: false,
        code: "validation",
        message: "Please fix the highlighted fields and try again.",
        fieldErrors: validation.fieldErrors,
      };
    }

    // Extra guard: an obligation with no outstanding balance has already been
    // settled in full and can never receive another payment or attempt.
    if (balance.outstanding <= 0) {
      return {
        ok: false,
        code: "validation",
        message: "Please fix the highlighted fields and try again.",
        fieldErrors: {
          amount: "This obligation is already paid in full.",
        },
      };
    }

    const data = validation.data;
    const now = new Date().toISOString();
    const payment = {
      id: `pay-${crypto.randomUUID()}`,
      obligationId: obligation.id,
      residentId: resident.id,
      amount: data.amount,
      method: data.method,
      status: data.status,
      paidOn: data.paidOn,
      transactionRef: data.transactionRef,
      notes: data.notes,
      createdAt: now,
    };

    await rentRepository.addPayment(payment);

    const collectedAfter =
      data.status === "paid"
        ? Math.min(balance.amountDue, balance.amountPaid + data.amount)
        : balance.amountPaid;
    const outstandingAfter = Math.max(0, balance.amountDue - collectedAfter);
    const obligationStatus = getObligationStatus(
      obligation,
      collectedAfter,
      dataset.asOfDate,
    );

    return {
      ok: true,
      paymentId: payment.id,
      residentId: resident.id,
      residentName: resident.name,
      obligationId: obligation.id,
      billingMonth: obligation.billingMonth,
      billingMonthLabel: formatBillingMonth(obligation.billingMonth, "long"),
      amount: payment.amount,
      amountLabel: formatCurrency(payment.amount),
      method: payment.method,
      status: payment.status,
      statusLabel: PAYMENT_STATUS_LABELS[payment.status],
      outstandingBefore: balance.outstanding,
      outstandingAfter,
      outstandingAfterLabel: formatCurrency(outstandingAfter),
      obligationStatus,
    };
  } catch (error) {
    console.error("[payments] Failed to record payment:", error);
    return { ok: false, code: "unexpected", message: PAYMENT_RECORD_ERROR_MESSAGE };
  }
}
