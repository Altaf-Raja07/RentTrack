import { daysBetween, formatIsoDate, getIsoYear } from "@/lib/date";
import type { IsoDate, RentUrgency } from "@/types/rent";

/** Rent due within this many days is flagged as "due soon". */
export const DUE_SOON_WINDOW_DAYS = 3;

export interface RentDueStatus {
  status: RentUrgency;
  /** Calendar days from the reference date to the due date (negative = overdue). */
  daysUntilDue: number;
  /** Full sentence, e.g. "Overdue by 3 days". */
  timingLabel: string;
  /** Compact label for badges, e.g. "Overdue · 3d". */
  badgeLabel: string;
  /** Short due date, e.g. "22 Dec" (includes the year when it differs). */
  dueDateLabel: string;
}

function urgencyFromDays(
  daysUntilDue: number,
  dueSoonWindowDays: number,
): RentUrgency {
  if (daysUntilDue < 0) return "overdue";
  if (daysUntilDue <= dueSoonWindowDays) return "due-soon";
  return "upcoming";
}

function formatDayCount(days: number): string {
  return `${days} ${days === 1 ? "day" : "days"}`;
}

/**
 * Due status derived purely from calendar dates — never from a stored badge.
 * Both dates are timezone-safe `YYYY-MM-DD` strings.
 */
export function getRentUrgency(
  dueDate: IsoDate,
  asOfDate: IsoDate,
  dueSoonWindowDays = DUE_SOON_WINDOW_DAYS,
): RentUrgency {
  return urgencyFromDays(
    daysBetween(asOfDate, dueDate),
    Math.max(0, dueSoonWindowDays),
  );
}

/** Status, timing copy and due date label for an unpaid rent obligation. */
export function describeRentDue(
  dueDate: IsoDate,
  asOfDate: IsoDate,
  dueSoonWindowDays = DUE_SOON_WINDOW_DAYS,
): RentDueStatus {
  const daysUntilDue = daysBetween(asOfDate, dueDate);
  const status = urgencyFromDays(
    daysUntilDue,
    Math.max(0, dueSoonWindowDays),
  );

  let timingLabel: string;
  let badgeLabel: string;

  if (daysUntilDue < 0) {
    const daysOverdue = Math.abs(daysUntilDue);
    timingLabel = `Overdue by ${formatDayCount(daysOverdue)}`;
    badgeLabel = `Overdue · ${daysOverdue}d`;
  } else if (daysUntilDue === 0) {
    timingLabel = "Due today";
    badgeLabel = "Due soon · today";
  } else {
    timingLabel = `Due in ${formatDayCount(daysUntilDue)}`;
    badgeLabel =
      status === "due-soon"
        ? `Due soon · ${daysUntilDue}d`
        : `Upcoming · ${daysUntilDue}d`;
  }

  const dueDateLabel = formatIsoDate(
    dueDate,
    getIsoYear(dueDate) === getIsoYear(asOfDate) ? "short" : "medium",
  );

  return { status, daysUntilDue, timingLabel, badgeLabel, dueDateLabel };
}
