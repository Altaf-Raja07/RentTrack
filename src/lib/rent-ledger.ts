import { compareIsoDates } from "@/lib/date";
import type {
  IsoDate,
  ObligationStatus,
  Payment,
  RentDataset,
  RentObligation,
} from "@/types/rent";

/**
 * Pure, shared rent-ledger helpers.
 *
 * Every page answers the same questions — how much has actually been
 * collected for an obligation, what is still outstanding, and what is its
 * payment status? Those rules live here once:
 *
 * - only `paid` (received & verified) payments reduce a balance; `pending`
 *   and `failed` attempts never do,
 * - an obligation can never be settled for more than it was billed,
 * - statuses are derived from the balance and due date, never stored.
 */

/** Sum of settled (`paid`) payments applied to each obligation. */
export function sumPaidByObligation(
  payments: readonly Payment[],
): Map<string, number> {
  const paidByObligation = new Map<string, number>();
  for (const payment of payments) {
    if (payment.status !== "paid") continue;
    const current = paidByObligation.get(payment.obligationId) ?? 0;
    paidByObligation.set(payment.obligationId, current + payment.amount);
  }
  return paidByObligation;
}

/** Settled amount per obligation, capped at the amount billed. */
export function calculateSettledAmounts(
  obligations: readonly RentObligation[],
  paidByObligation: ReadonlyMap<string, number>,
): Map<string, number> {
  const balances = calculateObligationBalancesFromPaidMap(
    obligations,
    paidByObligation,
  );
  const settledByObligation = new Map<string, number>();
  for (const [obligationId, balance] of balances) {
    settledByObligation.set(obligationId, balance.amountPaid);
  }
  return settledByObligation;
}

export interface ObligationBalance {
  /** Amount originally billed, in whole rupees. */
  amountDue: number;
  /** Settled (`paid`) receipts applied, capped at amountDue. */
  amountPaid: number;
  /** What remains to be collected. */
  outstanding: number;
}

function calculateObligationBalancesFromPaidMap(
  obligations: readonly RentObligation[],
  paidByObligation: ReadonlyMap<string, number>,
): Map<string, ObligationBalance> {
  const balances = new Map<string, ObligationBalance>();
  for (const obligation of obligations) {
    const paid = paidByObligation.get(obligation.id) ?? 0;
    const amountPaid = Math.max(0, Math.min(obligation.amountDue, paid));
    balances.set(obligation.id, {
      amountDue: obligation.amountDue,
      amountPaid,
      outstanding: Math.max(0, obligation.amountDue - amountPaid),
    });
  }
  return balances;
}

/**
 * Balance for every obligation in the dataset, derived from all payment
 * records. This is the single source used by the dashboard, payments module
 * and resident rent history.
 */
export function calculateObligationBalances(
  obligations: readonly RentObligation[],
  payments: readonly Payment[],
): Map<string, ObligationBalance> {
  return calculateObligationBalancesFromPaidMap(
    obligations,
    sumPaidByObligation(payments),
  );
}

/**
 * Payment status for one obligation, in priority order:
 * 1. `paid` — outstanding balance is zero.
 * 2. `partially-paid` — some money was received but a balance remains.
 * 3. `overdue` — nothing received yet and the due date has passed.
 * 4. `pending` — nothing received yet and the due date has not passed.
 *
 * Whether a partially paid obligation is past its due date is answered
 * separately by `isObligationOverdue`, because its remaining balance still
 * contributes to overdue rent.
 */
export function getObligationStatus(
  obligation: Pick<RentObligation, "amountDue" | "dueDate">,
  amountPaid: number,
  asOfDate: IsoDate,
): ObligationStatus {
  if (amountPaid >= obligation.amountDue) return "paid";
  if (amountPaid > 0) return "partially-paid";
  if (compareIsoDates(obligation.dueDate, asOfDate) < 0) return "overdue";
  return "pending";
}

/** True when a due date has passed and money is still outstanding. */
export function isObligationOverdue(
  dueDate: IsoDate,
  outstanding: number,
  asOfDate: IsoDate,
): boolean {
  return outstanding > 0 && compareIsoDates(dueDate, asOfDate) < 0;
}

/** Look up an obligation's balance, falling back to fully outstanding. */
export function balanceForObligation(
  obligation: Pick<RentObligation, "amountDue">,
  balances: ReadonlyMap<string, ObligationBalance>,
  obligationId: string,
): ObligationBalance {
  return (
    balances.get(obligationId) ?? {
      amountDue: obligation.amountDue,
      amountPaid: 0,
      outstanding: obligation.amountDue,
    }
  );
}

/** Convenience: balances keyed by obligation id for a whole dataset. */
export function buildDatasetBalances(
  dataset: Pick<RentDataset, "rentObligations" | "payments">,
): Map<string, ObligationBalance> {
  return calculateObligationBalances(
    dataset.rentObligations,
    dataset.payments,
  );
}
