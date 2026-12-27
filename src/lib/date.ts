import type { BillingMonth, IsoDate } from "@/types/rent";

/**
 * Timezone-safe, date-only utilities.
 *
 * All rent dates are calendar dates (`YYYY-MM-DD`). Conversion to epoch
 * milliseconds always uses UTC midnight, and formatting reads UTC parts
 * directly, so results never shift with the server's or browser's timezone.
 */

export const MONTH_NAMES = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
] as const;

export const MONTH_SHORT_NAMES = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
] as const;

const MS_PER_DAY = 86_400_000;
const ISO_DATE_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/;
const BILLING_MONTH_PATTERN = /^(\d{4})-(0[1-9]|1[0-2])$/;

function pad2(value: number): string {
  return String(value).padStart(2, "0");
}

/** True when `value` is a real calendar date in `YYYY-MM-DD` form. */
export function isIsoDate(value: string): value is IsoDate {
  const match = ISO_DATE_PATTERN.exec(value);
  if (!match) return false;

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  if (month < 1 || month > 12 || day < 1 || day > 31) return false;

  const date = new Date(Date.UTC(year, month - 1, day));
  return (
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day
  );
}

/** True when `value` is a billing month in `YYYY-MM` form. */
export function isBillingMonth(value: string): value is BillingMonth {
  return BILLING_MONTH_PATTERN.test(value);
}

/** UTC midnight for an ISO calendar date, in epoch milliseconds. */
export function isoDateToUtcMs(date: IsoDate): number {
  const match = ISO_DATE_PATTERN.exec(date);
  if (!match) {
    throw new RangeError(`Invalid ISO date: "${date}"`);
  }

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const ms = Date.UTC(year, month - 1, day);
  const check = new Date(ms);

  if (
    check.getUTCFullYear() !== year ||
    check.getUTCMonth() !== month - 1 ||
    check.getUTCDate() !== day
  ) {
    throw new RangeError(`Invalid ISO date: "${date}"`);
  }

  return ms;
}

function utcMsToIsoDate(ms: number): IsoDate {
  const date = new Date(ms);
  return `${date.getUTCFullYear()}-${pad2(date.getUTCMonth() + 1)}-${pad2(
    date.getUTCDate(),
  )}`;
}

/** Whole calendar days from `start` to `end` (negative when `end` is earlier). */
export function daysBetween(start: IsoDate, end: IsoDate): number {
  return Math.round((isoDateToUtcMs(end) - isoDateToUtcMs(start)) / MS_PER_DAY);
}

/** Add (or subtract) calendar days without any local-timezone involvement. */
export function addDays(date: IsoDate, days: number): IsoDate {
  return utcMsToIsoDate(isoDateToUtcMs(date) + days * MS_PER_DAY);
}

/** Chronological comparison for ISO dates: negative, zero or positive. */
export function compareIsoDates(a: IsoDate, b: IsoDate): number {
  return isoDateToUtcMs(a) - isoDateToUtcMs(b);
}

/** Billing month (`YYYY-MM`) that an ISO date falls in. */
export function getBillingMonth(date: IsoDate): BillingMonth {
  isoDateToUtcMs(date);
  return date.slice(0, 7);
}

export interface BillingMonthParts {
  year: number;
  /** Zero-based month index (0 = January). */
  monthIndex: number;
}

export function billingMonthParts(month: BillingMonth): BillingMonthParts {
  if (!isBillingMonth(month)) {
    throw new RangeError(`Invalid billing month: "${month}"`);
  }
  return {
    year: Number(month.slice(0, 4)),
    monthIndex: Number(month.slice(5, 7)) - 1,
  };
}

function partsToBillingMonth(year: number, monthIndex: number): BillingMonth {
  return `${String(year).padStart(4, "0")}-${pad2(monthIndex + 1)}`;
}

/** Move a billing month forward or backward by a number of months. */
export function shiftBillingMonth(
  month: BillingMonth,
  deltaMonths: number,
): BillingMonth {
  const { year, monthIndex } = billingMonthParts(month);
  const total = year * 12 + monthIndex + deltaMonths;
  return partsToBillingMonth(Math.floor(total / 12), ((total % 12) + 12) % 12);
}

/** Last calendar day of a billing month, as an ISO date. */
export function getBillingMonthEnd(month: BillingMonth): IsoDate {
  const { year, monthIndex } = billingMonthParts(month);
  const day = new Date(Date.UTC(year, monthIndex + 1, 0)).getUTCDate();
  return `${month}-${pad2(day)}`;
}

/**
 * Consecutive billing months ending at `endMonth` (inclusive), oldest first.
 * Returns an empty list when `count` is zero or negative.
 */
export function listBillingMonthsEndingAt(
  endMonth: BillingMonth,
  count: number,
): BillingMonth[] {
  billingMonthParts(endMonth);
  const total = Math.max(0, Math.trunc(count));
  return Array.from({ length: total }, (_, index) =>
    shiftBillingMonth(endMonth, index - (total - 1)),
  );
}

/** e.g. "December 2026" (long) or "Dec 2026" (short). */
export function formatBillingMonth(
  month: BillingMonth,
  style: "long" | "short" = "long",
): string {
  const { year, monthIndex } = billingMonthParts(month);
  const name =
    style === "long" ? MONTH_NAMES[monthIndex] : MONTH_SHORT_NAMES[monthIndex];
  return `${name} ${year}`;
}

/** Just the month name for chart axes, e.g. "Dec". */
export function formatBillingMonthName(month: BillingMonth): string {
  const { monthIndex } = billingMonthParts(month);
  return MONTH_SHORT_NAMES[monthIndex];
}

/**
 * - `short`: "22 Dec"
 * - `medium`: "22 Dec 2026"
 * - `long`: "22 December 2026"
 */
export function formatIsoDate(
  date: IsoDate,
  style: "short" | "medium" | "long" = "medium",
): string {
  const ms = isoDateToUtcMs(date);
  const value = new Date(ms);
  const day = value.getUTCDate();
  const monthIndex = value.getUTCMonth();
  const year = value.getUTCFullYear();

  if (style === "long") {
    return `${day} ${MONTH_NAMES[monthIndex]} ${year}`;
  }
  if (style === "medium") {
    return `${day} ${MONTH_SHORT_NAMES[monthIndex]} ${year}`;
  }
  return `${day} ${MONTH_SHORT_NAMES[monthIndex]}`;
}

/** Calendar year of an ISO date, e.g. 2026. */
export function getIsoYear(date: IsoDate): number {
  return new Date(isoDateToUtcMs(date)).getUTCFullYear();
}

/**
 * Calendar date of a stored UTC timestamp (`YYYY-MM-DDTHH:mm:ss.sssZ`),
 * formatted like `formatIsoDate` so records created in UTC never shift a day.
 */
export function formatIsoDateTime(
  timestamp: string,
  style: "short" | "medium" | "long" = "medium",
): string {
  return formatIsoDate(timestamp.slice(0, 10), style);
}
