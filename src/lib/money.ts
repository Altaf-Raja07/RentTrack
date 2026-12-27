/**
 * Exact money helpers.
 *
 * RentTrack stores and calculates every amount as an exact integer in whole
 * Indian rupees — never as a floating-point number. Every parse and sum goes
 * through these helpers so partial payments, balances and totals can never
 * drift because of floating-point rounding.
 */

/**
 * Parse user-entered whole rupees, tolerating "₹", commas and spaces.
 * Returns `null` for anything that is not a non-negative safe integer.
 */
export function parseWholeRupees(raw: string): number | null {
  const cleaned = raw.trim().replace(/[₹,\s]/g, "");
  if (!/^\d+$/.test(cleaned)) return null;
  const value = Number(cleaned);
  return Number.isSafeInteger(value) ? value : null;
}

/** True for non-negative whole-rupee values that are safe integers. */
export function isWholeRupeeAmount(value: number): boolean {
  return Number.isSafeInteger(value) && value >= 0;
}

/** Exact integer sum of whole-rupee amounts. */
export function sumWholeRupees(values: Iterable<number>): number {
  let total = 0;
  for (const value of values) {
    if (!isWholeRupeeAmount(value)) {
      throw new RangeError(`Invalid whole-rupee amount: ${value}`);
    }
    total += value;
    if (!Number.isSafeInteger(total)) {
      throw new RangeError("Whole-rupee total exceeds the safe integer range");
    }
  }
  return total;
}
