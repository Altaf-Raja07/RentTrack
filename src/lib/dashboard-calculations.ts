import {
  compareIsoDates,
  formatBillingMonth,
  formatBillingMonthName,
  formatIsoDate,
  getBillingMonth,
  getBillingMonthEnd,
  isBillingMonth,
  listBillingMonthsEndingAt,
} from "@/lib/date";
import { describeRentDue } from "@/lib/rent-status";
import type {
  DashboardSnapshot,
  DashboardStats,
  MonthOption,
  MonthlyCollectionPoint,
  RecentPayment,
  UpcomingRentItem,
} from "@/types/dashboard";
import type {
  BillingMonth,
  PaymentStatus,
  RentDataset,
  RentObligation,
  Resident,
} from "@/types/rent";

/**
 * Pure dashboard calculations over raw domain records.
 *
 * Nothing in this module reads the clock, the network or React state: every
 * figure is derived from the dataset passed in, so it is deterministic and
 * can be reused unchanged when a real database replaces the demo records.
 */

/** Number of months shown in the monthly collection chart. */
export const COLLECTION_WINDOW_MONTHS = 6;

/** Maximum number of rows returned for recent payment activity. */
export const RECENT_PAYMENTS_LIMIT = 7;

const PAYMENT_STATUS_LABELS: Record<PaymentStatus, string> = {
  paid: "Paid",
  pending: "Pending",
  failed: "Failed",
};

interface LedgerIndex {
  residentById: Map<string, Resident>;
  obligationById: Map<string, RentObligation>;
  obligationsByMonth: Map<BillingMonth, RentObligation[]>;
  /** Settled (paid) amount applied to each obligation, capped at amount due. */
  settledByObligation: Map<string, number>;
}

function indexLedger(dataset: RentDataset): LedgerIndex {
  const residentById = new Map<string, Resident>();
  for (const resident of dataset.residents) {
    residentById.set(resident.id, resident);
  }

  const obligationById = new Map<string, RentObligation>();
  const obligationsByMonth = new Map<BillingMonth, RentObligation[]>();
  for (const obligation of dataset.rentObligations) {
    obligationById.set(obligation.id, obligation);
    const list = obligationsByMonth.get(obligation.billingMonth);
    if (list) {
      list.push(obligation);
    } else {
      obligationsByMonth.set(obligation.billingMonth, [obligation]);
    }
  }

  const paidByObligation = new Map<string, number>();
  for (const payment of dataset.payments) {
    if (payment.status !== "paid") continue;
    paidByObligation.set(
      payment.obligationId,
      (paidByObligation.get(payment.obligationId) ?? 0) + payment.amount,
    );
  }

  const settledByObligation = new Map<string, number>();
  for (const obligation of dataset.rentObligations) {
    const paid = paidByObligation.get(obligation.id) ?? 0;
    settledByObligation.set(
      obligation.id,
      Math.max(0, Math.min(obligation.amountDue, paid)),
    );
  }

  return {
    residentById,
    obligationById,
    obligationsByMonth,
    settledByObligation,
  };
}

function outstandingFor(obligation: RentObligation, ledger: LedgerIndex): number {
  return Math.max(
    0,
    obligation.amountDue - (ledger.settledByObligation.get(obligation.id) ?? 0),
  );
}

function sortMonthsDescending(months: Iterable<BillingMonth>): BillingMonth[] {
  return Array.from(new Set(months)).sort((a, b) => b.localeCompare(a));
}

/** Billing months that have at least one rent obligation, newest first. */
export function getAvailableMonths(dataset: RentDataset): MonthOption[] {
  return sortMonthsDescending(
    dataset.rentObligations.map((obligation) => obligation.billingMonth),
  ).map((month) => ({
    month,
    label: formatBillingMonth(month, "long"),
    shortLabel: formatBillingMonth(month, "short"),
  }));
}

/**
 * Pick the requested month when it exists in the dataset, otherwise fall back
 * to the latest month with rent obligations (or the as-of month if empty).
 */
export function resolveSelectedMonth(
  dataset: RentDataset,
  requestedMonth?: string | null,
): BillingMonth {
  const months = getAvailableMonths(dataset).map((option) => option.month);

  if (months.length === 0) {
    return requestedMonth && isBillingMonth(requestedMonth)
      ? requestedMonth
      : getBillingMonth(dataset.asOfDate);
  }

  return requestedMonth && months.includes(requestedMonth as BillingMonth)
    ? (requestedMonth as BillingMonth)
    : months[0];
}

/**
 * Summary figures for one billing month.
 * Collected amounts count only settled (`paid`) payments.
 */
export function calculateDashboardStats(
  dataset: RentDataset,
  selectedMonth: BillingMonth,
): DashboardStats {
  const ledger = indexLedger(dataset);
  const obligations = ledger.obligationsByMonth.get(selectedMonth) ?? [];

  const monthEnd = getBillingMonthEnd(selectedMonth);
  const totalResidents = dataset.residents.filter(
    (resident) =>
      resident.status === "active" &&
      resident.joinedOn <= monthEnd &&
      (resident.movedOutOn == null || resident.movedOutOn > monthEnd),
  ).length;
  const newResidentsThisMonth = dataset.residents.filter(
    (resident) => getBillingMonth(resident.joinedOn) === selectedMonth,
  ).length;

  let rentBilled = 0;
  let rentCollected = 0;
  let rentPending = 0;
  let overdueAmount = 0;
  let overdueCount = 0;
  const pendingResidentIds = new Set<string>();

  for (const obligation of obligations) {
    const settled = ledger.settledByObligation.get(obligation.id) ?? 0;
    const outstanding = outstandingFor(obligation, ledger);

    rentBilled += obligation.amountDue;
    rentCollected += settled;
    rentPending += outstanding;

    if (outstanding > 0) {
      pendingResidentIds.add(obligation.residentId);
      if (compareIsoDates(obligation.dueDate, dataset.asOfDate) < 0) {
        overdueAmount += outstanding;
        overdueCount += 1;
      }
    }
  }

  return {
    totalResidents,
    newResidentsThisMonth,
    rentBilled,
    rentCollected,
    rentPending,
    residentsPending: pendingResidentIds.size,
    overdueAmount,
    overdueCount,
    collectionRatePercent:
      rentBilled > 0 ? Math.round((rentCollected / rentBilled) * 100) : null,
  };
}

/**
 * Six-month series ending at the latest month with rent obligations.
 * Months inside the window without any obligations are kept as zero-value
 * points so the chart and its data table stay continuous.
 */
export function buildMonthlyCollection(
  dataset: RentDataset,
  selectedMonth: BillingMonth,
): MonthlyCollectionPoint[] {
  if (dataset.rentObligations.length === 0) return [];

  const ledger = indexLedger(dataset);
  const latestMonth = sortMonthsDescending(ledger.obligationsByMonth.keys())[0];
  const windowMonths = listBillingMonthsEndingAt(
    latestMonth,
    COLLECTION_WINDOW_MONTHS,
  );

  return windowMonths.map((month) => {
    const obligations = ledger.obligationsByMonth.get(month) ?? [];
    let collected = 0;
    let pending = 0;
    let billed = 0;

    for (const obligation of obligations) {
      billed += obligation.amountDue;
      collected += ledger.settledByObligation.get(obligation.id) ?? 0;
      pending += outstandingFor(obligation, ledger);
    }

    return {
      month,
      monthLabel: formatBillingMonthName(month),
      fullLabel: formatBillingMonth(month, "long"),
      collected,
      pending,
      billed,
      hasActivity: obligations.length > 0,
      isSelected: month === selectedMonth,
    };
  });
}

/**
 * Unpaid rent obligations for the selected month, earliest due date first,
 * with statuses calculated from the dataset's as-of date.
 */
export function buildUpcomingRent(
  dataset: RentDataset,
  selectedMonth: BillingMonth,
): UpcomingRentItem[] {
  const ledger = indexLedger(dataset);
  const obligations = ledger.obligationsByMonth.get(selectedMonth) ?? [];
  const items: UpcomingRentItem[] = [];

  for (const obligation of obligations) {
    const outstanding = outstandingFor(obligation, ledger);
    if (outstanding <= 0) continue;

    const resident = ledger.residentById.get(obligation.residentId);
    if (!resident) continue;

    const due = describeRentDue(obligation.dueDate, dataset.asOfDate);

    items.push({
      id: obligation.id,
      residentName: resident.name,
      roomNumber: resident.roomNumber,
      amount: outstanding,
      dueDate: obligation.dueDate,
      dueDateLabel: due.dueDateLabel,
      status: due.status,
      timingLabel: due.timingLabel,
      badgeLabel: due.badgeLabel,
      daysUntilDue: due.daysUntilDue,
    });
  }

  items.sort(
    (a, b) =>
      compareIsoDates(a.dueDate, b.dueDate) ||
      a.residentName.localeCompare(b.residentName) ||
      a.id.localeCompare(b.id),
  );
  return items;
}

/**
 * Latest payment activity applied to the selected month's rent obligations,
 * sorted newest first (ties broken by id for deterministic ordering).
 */
export function buildRecentPayments(
  dataset: RentDataset,
  selectedMonth: BillingMonth,
): RecentPayment[] {
  const ledger = indexLedger(dataset);
  const items: RecentPayment[] = [];

  for (const payment of dataset.payments) {
    const obligation = ledger.obligationById.get(payment.obligationId);
    if (!obligation || obligation.billingMonth !== selectedMonth) continue;

    const resident = ledger.residentById.get(obligation.residentId);
    if (!resident) continue;

    items.push({
      id: payment.id,
      residentName: resident.name,
      roomNumber: resident.roomNumber,
      amount: payment.amount,
      method: payment.method,
      status: payment.status,
      statusLabel: PAYMENT_STATUS_LABELS[payment.status],
      paidOn: payment.paidOn,
      paidOnLabel: formatIsoDate(payment.paidOn, "medium"),
      paidOnShortLabel: formatIsoDate(payment.paidOn, "short"),
    });
  }

  items.sort(
    (a, b) =>
      compareIsoDates(b.paidOn, a.paidOn) || a.id.localeCompare(b.id),
  );
  return items.slice(0, RECENT_PAYMENTS_LIMIT);
}

/** Build the complete dashboard view model for one selected month. */
export function buildDashboardSnapshot(
  dataset: RentDataset,
  options: { month?: string | null } = {},
): DashboardSnapshot {
  const selectedMonth = resolveSelectedMonth(dataset, options.month);

  return {
    isDemo: dataset.isDemo,
    asOfDate: dataset.asOfDate,
    asOfDateLabel: formatIsoDate(dataset.asOfDate, "medium"),
    selectedMonth,
    selectedMonthLabel: formatBillingMonth(selectedMonth, "long"),
    selectedMonthShortLabel: formatBillingMonth(selectedMonth, "short"),
    availableMonths: getAvailableMonths(dataset),
    stats: calculateDashboardStats(dataset, selectedMonth),
    monthlyCollection: buildMonthlyCollection(dataset, selectedMonth),
    upcomingRent: buildUpcomingRent(dataset, selectedMonth),
    recentPayments: buildRecentPayments(dataset, selectedMonth),
  };
}
