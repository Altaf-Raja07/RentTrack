import type { Payment, RentObligation } from "@/types/rent";

/**
 * Pure, shared rent-ledger helpers.
 *
 * Dashboard and resident views both answer "how much of this obligation has
 * been settled?", so the rule lives here: only `paid` payments reduce a
 * balance, and an obligation can never be settled for more than it was billed.
 */

/** Sum of settled (`paid`) payments applied to each obligation. */
export function sumPaidByObligation(
  payments: readonly Payment[],
): Map<string, number> {
  const paidByObligation = new Map<string, number>();
  for (const payment of payments) {
    if (payment.status !== "paid") continue;
    paidByObligation.set(
      payment.obligationId,
      (paidByObligation.get(payment.obligationId) ?? 0) + payment.amount,
    );
  }
  return paidByObligation;
}

/** Settled amount per obligation, capped at the amount billed. */
export function calculateSettledAmounts(
  obligations: readonly RentObligation[],
  paidByObligation: ReadonlyMap<string, number>,
): Map<string, number> {
  const settledByObligation = new Map<string, number>();
  for (const obligation of obligations) {
    const paid = paidByObligation.get(obligation.id) ?? 0;
    settledByObligation.set(
      obligation.id,
      Math.max(0, Math.min(obligation.amountDue, paid)),
    );
  }
  return settledByObligation;
}
