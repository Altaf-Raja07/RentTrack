import { getAvailableMonths, resolveSelectedMonth } from "@/lib/dashboard-calculations";
import {
  compareIsoDates,
  formatBillingMonth,
  formatIsoDate,
  formatIsoDateTime,
  getBillingMonth,
  getBillingMonthEnd,
  isBillingMonth,
  shiftBillingMonth,
} from "@/lib/date";
import { formatCurrency, getInitials } from "@/lib/format";
import {
  OBLIGATION_STATUS_LABELS,
  OBLIGATION_STATUSES,
  PAYMENT_STATUS_LABELS,
} from "@/lib/payment-constants";
import { PAYMENTS_PAGE_SIZE } from "@/lib/payments-url";
import {
  calculateObligationBalances,
  getObligationStatus,
  isObligationOverdue,
  type ObligationBalance,
} from "@/lib/rent-ledger";
import { describeRentDue } from "@/lib/rent-status";
import type {
  GenerationMonthOption,
  GenerationPreviewItem,
  ObligationRow,
  ObligationsSortKey,
  PaymentsOverviewSnapshot,
  PaymentsQuery,
  PaymentsSummary,
  PaymentActivitySummary,
  PaymentRow,
  PaymentTargetResident,
  RentGenerationPreview,
} from "@/types/payments";
import type {
  BillingMonth,
  ObligationStatus,
  RentDataset,
  RentObligation,
  Resident,
} from "@/types/rent";

/**
 * Pure Rent & Payments calculations over raw domain records.
 *
 * Nothing here reads the clock, the network or React state. Every balance,
 * status, summary and preview is derived from the dataset passed in using the
 * shared ledger rules in `src/lib/rent-ledger.ts`, so the dashboard, resident
 * details and payments pages always agree.
 */

function compareResidentNames(a: Resident, b: Resident): number {
  return (
    a.name.localeCompare(b.name, "en", { sensitivity: "base" }) ||
    a.id.localeCompare(b.id)
  );
}

function balanceOf(
  obligation: RentObligation,
  balances: ReadonlyMap<string, ObligationBalance>,
): ObligationBalance {
  return (
    balances.get(obligation.id) ?? {
      amountDue: obligation.amountDue,
      amountPaid: 0,
      outstanding: obligation.amountDue,
    }
  );
}

function buildObligationRow(
  obligation: RentObligation,
  resident: Resident,
  balance: ObligationBalance,
  asOfDate: string,
  paymentAttemptCount: number,
): ObligationRow {
  const status = getObligationStatus(obligation, balance.amountPaid, asOfDate);
  const due = describeRentDue(obligation.dueDate, asOfDate);

  return {
    id: obligation.id,
    residentId: resident.id,
    residentName: resident.name,
    residentInitials: getInitials(resident.name),
    roomNumber: resident.roomNumber,
    billingMonth: obligation.billingMonth,
    billingMonthLabel: formatBillingMonth(obligation.billingMonth, "long"),
    amountDue: balance.amountDue,
    amountDueLabel: formatCurrency(balance.amountDue),
    amountPaid: balance.amountPaid,
    amountPaidLabel: formatCurrency(balance.amountPaid),
    outstanding: balance.outstanding,
    outstandingLabel: formatCurrency(balance.outstanding),
    dueDate: obligation.dueDate,
    dueDateLabel: formatIsoDate(obligation.dueDate, "medium"),
    dueDateShortLabel: due.dueDateLabel,
    status,
    statusLabel: OBLIGATION_STATUS_LABELS[status],
    statusDetail: balance.outstanding > 0 ? due.timingLabel : null,
    canRecordPayment: balance.outstanding > 0,
    paymentAttemptCount,
  };
}

function compareObligationRows(
  a: ObligationRow,
  b: ObligationRow,
  sort: ObligationsSortKey,
): number {
  const byName = () =>
    a.residentName.localeCompare(b.residentName, "en", {
      sensitivity: "base",
    }) || a.id.localeCompare(b.id);

  switch (sort) {
    case "due-asc":
      return compareIsoDates(a.dueDate, b.dueDate) || byName();
    case "due-desc":
      return compareIsoDates(b.dueDate, a.dueDate) || byName();
    case "amount-desc":
      return b.amountDue - a.amountDue || byName();
    case "outstanding-desc":
      return b.outstanding - a.outstanding || byName();
    case "resident-asc":
    default:
      return byName();
  }
}

function buildPaymentHistory(
  dataset: RentDataset,
  selectedMonth: BillingMonth,
  residentById: ReadonlyMap<string, Resident>,
  obligationById: ReadonlyMap<string, RentObligation>,
): PaymentRow[] {
  const rows: PaymentRow[] = [];

  for (const payment of dataset.payments) {
    const obligation = obligationById.get(payment.obligationId);
    if (!obligation || obligation.billingMonth !== selectedMonth) continue;

    const resident =
      residentById.get(obligation.residentId) ??
      residentById.get(payment.residentId);
    if (!resident) continue;

    rows.push({
      id: payment.id,
      residentId: resident.id,
      residentName: resident.name,
      residentInitials: getInitials(resident.name),
      roomNumber: resident.roomNumber,
      obligationId: obligation.id,
      billingMonth: obligation.billingMonth,
      billingMonthLabel: formatBillingMonth(obligation.billingMonth, "long"),
      amount: payment.amount,
      amountLabel: formatCurrency(payment.amount),
      method: payment.method,
      status: payment.status,
      statusLabel: PAYMENT_STATUS_LABELS[payment.status],
      paidOn: payment.paidOn,
      paidOnLabel: formatIsoDate(payment.paidOn, "medium"),
      transactionRef: payment.transactionRef?.trim() || null,
      notes: payment.notes?.trim() || null,
      createdAt: payment.createdAt,
      createdAtLabel: formatIsoDateTime(payment.createdAt, "medium"),
    });
  }

  rows.sort(
    (a, b) => compareIsoDates(b.paidOn, a.paidOn) || a.id.localeCompare(b.id),
  );
  return rows;
}

function summarizePaymentActivity(rows: readonly PaymentRow[]): PaymentActivitySummary {
  let paidCount = 0;
  let paidTotal = 0;
  let pendingCount = 0;
  let pendingTotal = 0;
  let failedCount = 0;
  let failedTotal = 0;

  for (const row of rows) {
    if (row.status === "paid") {
      paidCount += 1;
      paidTotal += row.amount;
    } else if (row.status === "pending") {
      pendingCount += 1;
      pendingTotal += row.amount;
    } else {
      failedCount += 1;
      failedTotal += row.amount;
    }
  }

  return {
    totalAttempts: rows.length,
    paidCount,
    paidTotal,
    paidTotalLabel: formatCurrency(paidTotal),
    pendingCount,
    pendingTotal,
    pendingTotalLabel: formatCurrency(pendingTotal),
    failedCount,
    failedTotal,
    failedTotalLabel: formatCurrency(failedTotal),
  };
}

function summarizeMonth(
  dataset: RentDataset,
  selectedMonth: BillingMonth,
  balances: ReadonlyMap<string, ObligationBalance>,
): PaymentsSummary {
  const monthObligations = dataset.rentObligations.filter(
    (obligation) => obligation.billingMonth === selectedMonth,
  );

  let totalBilled = 0;
  let totalCollected = 0;
  let totalOutstanding = 0;
  let totalOverdue = 0;
  let overdueBalanceCount = 0;
  const statusCounts: Record<ObligationStatus, number> = {
    paid: 0,
    "partially-paid": 0,
    pending: 0,
    overdue: 0,
  };
  const statusAmounts: Record<ObligationStatus, number> = {
    paid: 0,
    "partially-paid": 0,
    pending: 0,
    overdue: 0,
  };
  const residentsWithBalance = new Set<string>();

  for (const obligation of monthObligations) {
    const balance = balanceOf(obligation, balances);
    totalBilled += balance.amountDue;
    totalCollected += balance.amountPaid;
    totalOutstanding += balance.outstanding;

    const status = getObligationStatus(
      obligation,
      balance.amountPaid,
      dataset.asOfDate,
    );
    statusCounts[status] += 1;
    if (status === "paid") {
      statusAmounts.paid += balance.amountPaid;
    } else {
      statusAmounts[status] += balance.outstanding;
      if (balance.outstanding > 0) {
        residentsWithBalance.add(obligation.residentId);
      }
    }

    if (
      isObligationOverdue(
        obligation.dueDate,
        balance.outstanding,
        dataset.asOfDate,
      )
    ) {
      totalOverdue += balance.outstanding;
      overdueBalanceCount += 1;
    }
  }

  return {
    totalBilled,
    totalBilledLabel: formatCurrency(totalBilled),
    totalCollected,
    totalCollectedLabel: formatCurrency(totalCollected),
    totalOutstanding,
    totalOutstandingLabel: formatCurrency(totalOutstanding),
    totalOverdue,
    totalOverdueLabel: formatCurrency(totalOverdue),
    collectionRatePercent:
      totalBilled > 0 ? Math.round((totalCollected / totalBilled) * 100) : null,
    obligationCount: monthObligations.length,
    overdueBalanceCount,
    residentsWithOutstanding: residentsWithBalance.size,
    statusBreakdown: OBLIGATION_STATUSES.map((status) => ({
      status,
      label: OBLIGATION_STATUS_LABELS[status],
      count: statusCounts[status],
      amount: statusAmounts[status],
      amountLabel: formatCurrency(statusAmounts[status]),
    })),
  };
}

function buildPaymentTargets(
  dataset: RentDataset,
  balances: ReadonlyMap<string, ObligationBalance>,
): PaymentTargetResident[] {
  const obligationsByResident = new Map<string, RentObligation[]>();
  for (const obligation of dataset.rentObligations) {
    const list = obligationsByResident.get(obligation.residentId);
    if (list) {
      list.push(obligation);
    } else {
      obligationsByResident.set(obligation.residentId, [obligation]);
    }
  }

  const targets: PaymentTargetResident[] = [];
  const residents = [...dataset.residents].sort(compareResidentNames);

  for (const resident of residents) {
    const obligations = (obligationsByResident.get(resident.id) ?? [])
      .map((obligation) => ({
        obligation,
        balance: balanceOf(obligation, balances),
      }))
      .filter(({ balance }) => balance.outstanding > 0)
      .sort(
        (a, b) =>
          b.obligation.billingMonth.localeCompare(a.obligation.billingMonth) ||
          a.obligation.id.localeCompare(b.obligation.id),
      );

    if (obligations.length === 0) continue;

    targets.push({
      residentId: resident.id,
      residentName: resident.name,
      initials: getInitials(resident.name),
      roomNumber: resident.roomNumber,
      joinedOn: resident.joinedOn,
      joinedOnLabel: formatIsoDate(resident.joinedOn, "medium"),
      obligations: obligations.map(({ obligation, balance }) => {
        const status = getObligationStatus(
          obligation,
          balance.amountPaid,
          dataset.asOfDate,
        );
        return {
          obligationId: obligation.id,
          billingMonth: obligation.billingMonth,
          billingMonthLabel: formatBillingMonth(obligation.billingMonth, "long"),
          amountDue: balance.amountDue,
          amountDueLabel: formatCurrency(balance.amountDue),
          amountPaid: balance.amountPaid,
          amountPaidLabel: formatCurrency(balance.amountPaid),
          outstanding: balance.outstanding,
          outstandingLabel: formatCurrency(balance.outstanding),
          dueDate: obligation.dueDate,
          dueDateLabel: formatIsoDate(obligation.dueDate, "medium"),
          status,
          statusLabel: OBLIGATION_STATUS_LABELS[status],
        };
      }),
    });
  }

  return targets;
}

/**
 * Billing months the generator accepts: the recent six months ending at the
 * as-of month (extended if older obligations exist) plus the next month.
 * Newest first so the upcoming month is easy to pick.
 */
export function getGenerationMonthOptions(
  dataset: RentDataset,
): GenerationMonthOption[] {
  const asOfMonth = getBillingMonth(dataset.asOfDate);
  const defaultEarliest = shiftBillingMonth(asOfMonth, -5);
  const existingEarliest = dataset.rentObligations
    .map((obligation) => obligation.billingMonth)
    .filter(isBillingMonth)
    .sort()[0];
  const earliest =
    existingEarliest && existingEarliest < defaultEarliest
      ? existingEarliest
      : defaultEarliest;
  const latest = shiftBillingMonth(asOfMonth, 1);

  const months: BillingMonth[] = [];
  let cursor = earliest;
  // Bounded loop guards against malformed data; 36 months is plenty.
  for (let guard = 0; guard < 36 && cursor <= latest; guard += 1) {
    months.push(cursor);
    cursor = shiftBillingMonth(cursor, 1);
  }

  return months.reverse().map((month) => ({
    month,
    label: formatBillingMonth(month, "long"),
    isCurrent: month === asOfMonth,
    isUpcoming: month > asOfMonth,
  }));
}

/** True when `month` is a valid billing month inside the generator range. */
export function isGenerationMonthAllowed(
  dataset: RentDataset,
  month: unknown,
): month is BillingMonth {
  if (typeof month !== "string" || !isBillingMonth(month)) return false;
  return getGenerationMonthOptions(dataset).some(
    (option) => option.month === month,
  );
}

/**
 * Preview exactly which obligations generating bills for `month` would add.
 * Never mutates anything — the dialog shows this before the owner confirms.
 *
 * - Active residents who joined after the billing month are skipped.
 * - Inactive residents are never billed.
 * - Residents who already have an obligation for the month are skipped.
 * - Due date is the 5th of the month, or the joining date if they joined
 *   after the 5th.
 */
export function buildRentGenerationPreview(
  dataset: RentDataset,
  month: BillingMonth,
): RentGenerationPreview {
  const monthEnd = getBillingMonthEnd(month);
  const baseDueDate = `${month}-05`;
  const alreadyBilledIds = new Set(
    dataset.rentObligations
      .filter((obligation) => obligation.billingMonth === month)
      .map((obligation) => obligation.residentId),
  );

  const items: GenerationPreviewItem[] = [];
  let alreadyBilled = 0;
  let inactive = 0;
  let notYetJoined = 0;
  let totalAmount = 0;

  const residents = [...dataset.residents].sort(compareResidentNames);

  for (const resident of residents) {
    if (compareIsoDates(resident.joinedOn, monthEnd) > 0) {
      notYetJoined += 1;
      continue;
    }
    if (resident.status !== "active") {
      inactive += 1;
      continue;
    }
    if (alreadyBilledIds.has(resident.id)) {
      alreadyBilled += 1;
      continue;
    }

    const dueDate =
      compareIsoDates(resident.joinedOn, baseDueDate) > 0
        ? resident.joinedOn
        : baseDueDate;
    const dueDateAdjustedToJoining = dueDate !== baseDueDate;

    items.push({
      residentId: resident.id,
      residentName: resident.name,
      initials: getInitials(resident.name),
      roomNumber: resident.roomNumber,
      monthlyRent: resident.monthlyRent,
      monthlyRentLabel: formatCurrency(resident.monthlyRent),
      joinedOn: resident.joinedOn,
      joinedOnLabel: formatIsoDate(resident.joinedOn, "medium"),
      joinedDuringMonth: getBillingMonth(resident.joinedOn) === month,
      dueDate,
      dueDateLabel: formatIsoDate(dueDate, "medium"),
      dueDateAdjustedToJoining,
    });
    totalAmount += resident.monthlyRent;
  }

  return {
    month,
    monthLabel: formatBillingMonth(month, "long"),
    items,
    totalAmount,
    totalAmountLabel: formatCurrency(totalAmount),
    skipped: { alreadyBilled, inactive, notYetJoined },
  };
}

/** Build the complete Rent & Payments view model for one request. */
export function buildPaymentsOverviewSnapshot(
  dataset: RentDataset,
  query: PaymentsQuery,
): PaymentsOverviewSnapshot {
  const selectedMonth = resolveSelectedMonth(dataset, query.requestedMonth);
  const availableMonths = getAvailableMonths(dataset);
  const balances = calculateObligationBalances(
    dataset.rentObligations,
    dataset.payments,
  );

  const residentById = new Map<string, Resident>();
  for (const resident of dataset.residents) {
    residentById.set(resident.id, resident);
  }
  const obligationById = new Map<string, RentObligation>();
  const paymentAttemptsByObligation = new Map<string, number>();
  for (const obligation of dataset.rentObligations) {
    obligationById.set(obligation.id, obligation);
  }
  for (const payment of dataset.payments) {
    paymentAttemptsByObligation.set(
      payment.obligationId,
      (paymentAttemptsByObligation.get(payment.obligationId) ?? 0) + 1,
    );
  }

  const summary = summarizeMonth(dataset, selectedMonth, balances);

  const normalizedQuery = query.query.trim().toLowerCase();
  const monthObligations = dataset.rentObligations.filter(
    (obligation) => obligation.billingMonth === selectedMonth,
  );
  const matchingRows: ObligationRow[] = [];
  for (const obligation of monthObligations) {
    const resident = residentById.get(obligation.residentId);
    if (!resident) continue;
    const row = buildObligationRow(
      obligation,
      resident,
      balanceOf(obligation, balances),
      dataset.asOfDate,
      paymentAttemptsByObligation.get(obligation.id) ?? 0,
    );
    if (query.status !== "all" && row.status !== query.status) continue;
    if (normalizedQuery) {
      const matchesName = row.residentName.toLowerCase().includes(normalizedQuery);
      const matchesRoom = row.roomNumber.toLowerCase().includes(normalizedQuery);
      if (!matchesName && !matchesRoom) continue;
    }
    matchingRows.push(row);
  }

  const sortedRows = [...matchingRows].sort((a, b) =>
    compareObligationRows(a, b, query.sort),
  );
  const totalItems = sortedRows.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / PAYMENTS_PAGE_SIZE));
  const requestedPage = Number.isFinite(query.page)
    ? Math.trunc(query.page)
    : 1;
  const page = Math.min(Math.max(1, requestedPage), totalPages);
  const startIndex = (page - 1) * PAYMENTS_PAGE_SIZE;
  const obligations = sortedRows.slice(startIndex, startIndex + PAYMENTS_PAGE_SIZE);

  const paymentHistory = buildPaymentHistory(
    dataset,
    selectedMonth,
    residentById,
    obligationById,
  );

  return {
    isDemo: dataset.isDemo,
    asOfDate: dataset.asOfDate,
    asOfDateLabel: formatIsoDate(dataset.asOfDate, "medium"),
    selectedMonth,
    selectedMonthLabel: formatBillingMonth(selectedMonth, "long"),
    selectedMonthShortLabel: formatBillingMonth(selectedMonth, "short"),
    availableMonths,
    summary,
    obligations,
    obligationFilters: {
      query: query.query.trim(),
      status: query.status,
      sort: query.sort,
    },
    obligationPagination: {
      page,
      pageSize: PAYMENTS_PAGE_SIZE,
      totalItems,
      totalPages,
      firstItemIndex: totalItems === 0 ? 0 : startIndex + 1,
      lastItemIndex: totalItems === 0 ? 0 : startIndex + obligations.length,
    },
    paymentHistory,
    paymentActivity: summarizePaymentActivity(paymentHistory),
    paymentTargets: buildPaymentTargets(dataset, balances),
    generationMonths: getGenerationMonthOptions(dataset),
  };
}
