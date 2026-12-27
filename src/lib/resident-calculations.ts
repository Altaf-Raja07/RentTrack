import {
  compareIsoDates,
  formatBillingMonth,
  formatIsoDate,
  formatIsoDateTime,
} from "@/lib/date";
import { formatCurrency, formatPhone, getInitials } from "@/lib/format";
import {
  OBLIGATION_STATUS_LABELS,
  PAYMENT_STATUS_LABELS,
} from "@/lib/payment-constants";
import {
  calculateObligationBalances,
  getObligationStatus,
  type ObligationBalance,
} from "@/lib/rent-ledger";
import { describeRentDue } from "@/lib/rent-status";
import { RESIDENTS_PAGE_SIZE } from "@/lib/residents-url";
import type {
  IsoDate,
  Payment,
  RentDataset,
  RentObligation,
  Resident,
} from "@/types/rent";
import type {
  ResidentDetailSnapshot,
  ResidentListItem,
  ResidentPaymentAttempt,
  ResidentRentRecord,
  ResidentRentRecordStatus,
  ResidentRentSummary,
  ResidentsListSnapshot,
  ResidentsSortKey,
  ResidentsSummary,
  ResidentStatusFilter,
} from "@/types/residents";
import type { ResidentFormValues } from "@/types/residents";

/**
 * Pure resident view-model calculations over raw domain records.
 *
 * Like `dashboard-calculations.ts`, nothing here reads the clock, the network
 * or React state. Search, status filters, sorting, pagination and rent
 * history are all derived from the dataset passed in, so the same logic works
 * unchanged when a real database replaces the demo records.
 */

interface ResidentLedger {
  obligationsByResident: Map<string, RentObligation[]>;
  paymentsByObligation: Map<string, Payment[]>;
  balancesByObligation: Map<string, ObligationBalance>;
  residentIdsWithPayments: Set<string>;
}

function indexResidentLedger(dataset: RentDataset): ResidentLedger {
  const obligationsByResident = new Map<string, RentObligation[]>();
  for (const obligation of dataset.rentObligations) {
    const list = obligationsByResident.get(obligation.residentId);
    if (list) {
      list.push(obligation);
    } else {
      obligationsByResident.set(obligation.residentId, [obligation]);
    }
  }

  const paymentsByObligation = new Map<string, Payment[]>();
  const residentIdsWithPayments = new Set<string>();
  for (const payment of dataset.payments) {
    const list = paymentsByObligation.get(payment.obligationId);
    if (list) {
      list.push(payment);
    } else {
      paymentsByObligation.set(payment.obligationId, [payment]);
    }
    residentIdsWithPayments.add(payment.residentId);
  }

  const balancesByObligation = calculateObligationBalances(
    dataset.rentObligations,
    dataset.payments,
  );

  return {
    obligationsByResident,
    paymentsByObligation,
    balancesByObligation,
    residentIdsWithPayments,
  };
}

function hasFinancialRecords(
  ledger: ResidentLedger,
  residentId: string,
): boolean {
  return (
    (ledger.obligationsByResident.get(residentId)?.length ?? 0) > 0 ||
    ledger.residentIdsWithPayments.has(residentId)
  );
}

/** Does any rent obligation or payment reference this resident? */
export function residentHasFinancialRecords(
  dataset: RentDataset,
  residentId: string,
): boolean {
  return hasFinancialRecords(indexResidentLedger(dataset), residentId);
}

/** Form-ready string values for editing an existing resident. */
export function toResidentFormValues(resident: Resident): ResidentFormValues {
  return {
    name: resident.name,
    phone: formatPhone(resident.phone),
    email: resident.email ?? "",
    roomNumber: resident.roomNumber,
    monthlyRent: String(resident.monthlyRent),
    securityDeposit: String(resident.securityDeposit),
    joinedOn: resident.joinedOn,
    emergencyContactName: resident.emergencyContact?.name ?? "",
    emergencyContactPhone: resident.emergencyContact
      ? formatPhone(resident.emergencyContact.phone)
      : "",
  };
}

export function buildResidentListItem(
  resident: Resident,
  hasDependentRecords: boolean,
): ResidentListItem {
  const movedOutOn = resident.movedOutOn ?? null;

  return {
    id: resident.id,
    name: resident.name,
    initials: getInitials(resident.name),
    phone: resident.phone,
    phoneLabel: formatPhone(resident.phone),
    email: resident.email ?? null,
    emergencyContact: resident.emergencyContact
      ? { ...resident.emergencyContact }
      : null,
    roomNumber: resident.roomNumber,
    monthlyRent: resident.monthlyRent,
    monthlyRentLabel: formatCurrency(resident.monthlyRent),
    securityDeposit: resident.securityDeposit,
    securityDepositLabel: formatCurrency(resident.securityDeposit),
    joinedOn: resident.joinedOn,
    joinedOnLabel: formatIsoDate(resident.joinedOn, "medium"),
    status: resident.status,
    statusLabel: resident.status === "active" ? "Active" : "Inactive",
    movedOutOn,
    movedOutOnLabel: movedOutOn ? formatIsoDate(movedOutOn, "medium") : null,
    createdAt: resident.createdAt,
    createdAtLabel: formatIsoDateTime(resident.createdAt, "medium"),
    updatedAt: resident.updatedAt,
    updatedAtLabel: formatIsoDateTime(resident.updatedAt, "medium"),
    hasFinancialRecords: hasDependentRecords,
    formValues: toResidentFormValues(resident),
  };
}

/** Headline counts and active rent roll across all resident records. */
export function summarizeResidents(residents: readonly Resident[]): ResidentsSummary {
  let active = 0;
  let inactive = 0;
  let totalMonthlyRent = 0;

  for (const resident of residents) {
    if (resident.status === "active") {
      active += 1;
      totalMonthlyRent += resident.monthlyRent;
    } else {
      inactive += 1;
    }
  }

  return {
    total: residents.length,
    active,
    inactive,
    totalMonthlyRent,
    totalMonthlyRentLabel: formatCurrency(totalMonthlyRent),
  };
}

function compareResidentNames(
  a: ResidentListItem,
  b: ResidentListItem,
): number {
  return (
    a.name.localeCompare(b.name, "en", { sensitivity: "base" }) ||
    a.id.localeCompare(b.id)
  );
}

function sortResidentItems(
  items: ResidentListItem[],
  sort: ResidentsSortKey,
): ResidentListItem[] {
  const sorted = [...items];

  switch (sort) {
    case "name-desc":
      sorted.sort((a, b) => compareResidentNames(b, a));
      break;
    case "joined-desc":
      sorted.sort(
        (a, b) =>
          compareIsoDates(b.joinedOn, a.joinedOn) || compareResidentNames(a, b),
      );
      break;
    case "joined-asc":
      sorted.sort(
        (a, b) =>
          compareIsoDates(a.joinedOn, b.joinedOn) || compareResidentNames(a, b),
      );
      break;
    case "rent-desc":
      sorted.sort(
        (a, b) => b.monthlyRent - a.monthlyRent || compareResidentNames(a, b),
      );
      break;
    case "rent-asc":
      sorted.sort(
        (a, b) => a.monthlyRent - b.monthlyRent || compareResidentNames(a, b),
      );
      break;
    case "name-asc":
    default:
      sorted.sort(compareResidentNames);
      break;
  }

  return sorted;
}

/**
 * Digits from a search query that could be part of a phone number. A leading
 * `0` or `91` country prefix is dropped when the query looks like a full
 * number, so "098765 43210" and "+91 98765 43210" both match the same resident.
 */
function phoneSearchDigits(normalizedQuery: string): string {
  let digits = normalizedQuery.replace(/\D/g, "");
  if (digits.length === 12 && digits.startsWith("91")) {
    digits = digits.slice(2);
  } else if (digits.length === 11 && digits.startsWith("0")) {
    digits = digits.slice(1);
  }
  return digits;
}

function matchesQuery(
  item: ResidentListItem,
  normalizedQuery: string,
  queryDigits: string,
): boolean {
  if (!normalizedQuery) return true;
  if (item.name.toLowerCase().includes(normalizedQuery)) return true;
  if (item.roomNumber.toLowerCase().includes(normalizedQuery)) return true;
  if (queryDigits) {
    const localDigits = item.phone.replace(/\D/g, "").slice(-10);
    if (
      localDigits.includes(queryDigits) ||
      `91${localDigits}`.includes(queryDigits)
    ) {
      return true;
    }
  }
  return false;
}

export interface ResidentsListQuery {
  query: string;
  status: ResidentStatusFilter;
  sort: ResidentsSortKey;
  page: number;
}

/** Build the residents list view model for one set of list controls. */
export function buildResidentsListSnapshot(
  dataset: RentDataset,
  query: ResidentsListQuery,
): ResidentsListSnapshot {
  const ledger = indexResidentLedger(dataset);
  const summary = summarizeResidents(dataset.residents);
  const normalizedQuery = query.query.trim().toLowerCase();
  const queryDigits = phoneSearchDigits(normalizedQuery);

  const matching = dataset.residents
    .map((resident) =>
      buildResidentListItem(
        resident,
        hasFinancialRecords(ledger, resident.id),
      ),
    )
    .filter((item) => {
      if (query.status !== "all" && item.status !== query.status) return false;
      return matchesQuery(item, normalizedQuery, queryDigits);
    });

  const sorted = sortResidentItems(matching, query.sort);
  const totalItems = sorted.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / RESIDENTS_PAGE_SIZE));
  const requestedPage = Number.isFinite(query.page) ? Math.trunc(query.page) : 1;
  const page = Math.min(Math.max(1, requestedPage), totalPages);
  const startIndex = (page - 1) * RESIDENTS_PAGE_SIZE;
  const residents = sorted.slice(startIndex, startIndex + RESIDENTS_PAGE_SIZE);

  return {
    isDemo: dataset.isDemo,
    asOfDate: dataset.asOfDate,
    asOfDateLabel: formatIsoDate(dataset.asOfDate, "medium"),
    summary,
    residents,
    pagination: {
      page,
      pageSize: RESIDENTS_PAGE_SIZE,
      totalItems,
      totalPages,
      firstItemIndex: totalItems === 0 ? 0 : startIndex + 1,
      lastItemIndex: totalItems === 0 ? 0 : startIndex + residents.length,
    },
    filters: {
      query: query.query.trim(),
      status: query.status,
      sort: query.sort,
    },
  };
}

function byNewestPaymentFirst(a: Payment, b: Payment): number {
  return compareIsoDates(b.paidOn, a.paidOn) || a.id.localeCompare(b.id);
}

/**
 * Rent charges and payments for one resident, newest billing month first,
 * derived strictly from the dataset's obligations and payments. A resident
 * with no obligations yet gets an empty list — nothing is fabricated.
 */
function buildRentHistory(
  residentId: string,
  ledger: ResidentLedger,
  asOfDate: IsoDate,
): ResidentRentRecord[] {
  const obligations = [
    ...(ledger.obligationsByResident.get(residentId) ?? []),
  ].sort(
    (a, b) =>
      b.billingMonth.localeCompare(a.billingMonth) || a.id.localeCompare(b.id),
  );

  return obligations.map((obligation) => {
    const balance = ledger.balancesByObligation.get(obligation.id) ?? {
      amountDue: obligation.amountDue,
      amountPaid: 0,
      outstanding: obligation.amountDue,
    };
    const settledAmount = balance.amountPaid;
    const outstandingAmount = balance.outstanding;
    const payments = [
      ...(ledger.paymentsByObligation.get(obligation.id) ?? []),
    ].sort(byNewestPaymentFirst);

    const attempts: ResidentPaymentAttempt[] = payments.map((payment) => ({
      id: payment.id,
      amount: payment.amount,
      amountLabel: formatCurrency(payment.amount),
      method: payment.method,
      status: payment.status,
      statusLabel: PAYMENT_STATUS_LABELS[payment.status],
      paidOn: payment.paidOn,
      paidOnLabel: formatIsoDate(payment.paidOn, "medium"),
      transactionRef: payment.transactionRef ?? null,
      notes: payment.notes ?? null,
    }));

    const status: ResidentRentRecordStatus = getObligationStatus(
      obligation,
      settledAmount,
      asOfDate,
    );
    const statusLabel = OBLIGATION_STATUS_LABELS[status];
    const statusDetail =
      outstandingAmount > 0
        ? describeRentDue(obligation.dueDate, asOfDate).timingLabel
        : null;

    const latestSettled = payments.find((payment) => payment.status === "paid");

    return {
      obligationId: obligation.id,
      billingMonth: obligation.billingMonth,
      monthLabel: formatBillingMonth(obligation.billingMonth, "long"),
      dueDate: obligation.dueDate,
      dueDateLabel: formatIsoDate(obligation.dueDate, "medium"),
      amountDue: obligation.amountDue,
      amountDueLabel: formatCurrency(obligation.amountDue),
      settledAmount,
      outstandingAmount,
      outstandingLabel: formatCurrency(outstandingAmount),
      status,
      statusLabel,
      statusDetail,
      settledOnLabel: latestSettled
        ? formatIsoDate(latestSettled.paidOn, "medium")
        : null,
      settledMethod: latestSettled ? latestSettled.method : null,
      attempts,
    };
  });
}

function summarizeRentHistory(
  history: readonly ResidentRentRecord[],
): ResidentRentSummary {
  let totalBilled = 0;
  let totalPaid = 0;
  let outstandingTotal = 0;
  let outstandingMonths = 0;
  let settledCount = 0;

  for (const record of history) {
    totalBilled += record.amountDue;
    totalPaid += record.settledAmount;
    outstandingTotal += record.outstandingAmount;
    if (record.outstandingAmount > 0) outstandingMonths += 1;
    if (record.status === "paid") settledCount += 1;
  }

  return {
    totalBilled,
    totalBilledLabel: formatCurrency(totalBilled),
    totalPaid,
    totalPaidLabel: formatCurrency(totalPaid),
    outstandingTotal,
    outstandingTotalLabel: formatCurrency(outstandingTotal),
    outstandingMonths,
    obligationCount: history.length,
    settledCount,
  };
}

/** Build the resident details view model, or `null` when the id is unknown. */
export function buildResidentDetailSnapshot(
  dataset: RentDataset,
  residentId: string,
): ResidentDetailSnapshot | null {
  const resident = dataset.residents.find((item) => item.id === residentId);
  if (!resident) return null;

  const ledger = indexResidentLedger(dataset);
  const rentHistory = buildRentHistory(resident.id, ledger, dataset.asOfDate);

  return {
    isDemo: dataset.isDemo,
    asOfDate: dataset.asOfDate,
    asOfDateLabel: formatIsoDate(dataset.asOfDate, "medium"),
    resident: buildResidentListItem(
      resident,
      hasFinancialRecords(ledger, resident.id),
    ),
    rentSummary: summarizeRentHistory(rentHistory),
    rentHistory,
  };
}
