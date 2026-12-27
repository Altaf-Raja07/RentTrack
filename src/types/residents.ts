import type {
  BillingMonth,
  EmergencyContact,
  IsoDate,
  IsoDateTime,
  ObligationStatus,
  PaymentMethod,
  PaymentStatus,
  ResidentStatus,
} from "@/types/rent";

/**
 * Resident management view models and form contracts.
 *
 * List and detail snapshots are produced by pure functions in
 * `src/lib/resident-calculations.ts` from the raw dataset, so components never
 * derive totals, balances or statuses on their own.
 */

export type ResidentStatusFilter = "all" | "active" | "inactive";

export type ResidentsSortKey =
  | "name-asc"
  | "name-desc"
  | "joined-desc"
  | "joined-asc"
  | "rent-desc"
  | "rent-asc";

/** Raw, string-based form state shared by the client form and server validation. */
export interface ResidentFormValues {
  name: string;
  phone: string;
  email: string;
  roomNumber: string;
  monthlyRent: string;
  securityDeposit: string;
  joinedOn: string;
  emergencyContactName: string;
  emergencyContactPhone: string;
}

export type ResidentField = keyof ResidentFormValues;

export type ResidentFieldErrors = Partial<Record<ResidentField, string>>;

/** Everything the residents list and resident details UI need for one resident. */
export interface ResidentListItem {
  id: string;
  name: string;
  initials: string;
  /** E.164 phone number, e.g. "+919876543210" (usable in `tel:` links). */
  phone: string;
  /** Display format, e.g. "+91 98765 43210". */
  phoneLabel: string;
  email: string | null;
  emergencyContact: EmergencyContact | null;
  roomNumber: string;
  monthlyRent: number;
  monthlyRentLabel: string;
  securityDeposit: number;
  securityDepositLabel: string;
  joinedOn: IsoDate;
  joinedOnLabel: string;
  status: ResidentStatus;
  statusLabel: string;
  movedOutOn: IsoDate | null;
  movedOutOnLabel: string | null;
  createdAt: IsoDateTime;
  createdAtLabel: string;
  updatedAt: IsoDateTime;
  updatedAtLabel: string;
  /** True when any rent obligation or payment references this resident. */
  hasFinancialRecords: boolean;
  /** Pre-formatted values used to prefill the edit form. */
  formValues: ResidentFormValues;
}

export interface ResidentsSummary {
  /** All resident records, active and inactive. */
  total: number;
  active: number;
  inactive: number;
  /** Monthly rent expected from active residents, in whole rupees. */
  totalMonthlyRent: number;
  totalMonthlyRentLabel: string;
}

export interface ResidentsPagination {
  page: number;
  pageSize: number;
  totalItems: number;
  totalPages: number;
  /** 1-based index of the first row on this page (0 when there are no rows). */
  firstItemIndex: number;
  /** 1-based index of the last row on this page (0 when there are no rows). */
  lastItemIndex: number;
}

export interface ResidentsListFilters {
  query: string;
  status: ResidentStatusFilter;
  sort: ResidentsSortKey;
}

export interface ResidentsListSnapshot {
  isDemo: boolean;
  asOfDate: IsoDate;
  asOfDateLabel: string;
  /** Counts across every resident record, unaffected by filters. */
  summary: ResidentsSummary;
  /** Residents matching the current search, filter and sort, for this page. */
  residents: ResidentListItem[];
  pagination: ResidentsPagination;
  filters: ResidentsListFilters;
}

/** Same centrally calculated statuses used by the Rent & Payments module. */
export type ResidentRentRecordStatus = ObligationStatus;

export interface ResidentPaymentAttempt {
  id: string;
  amount: number;
  amountLabel: string;
  method: PaymentMethod;
  status: PaymentStatus;
  statusLabel: string;
  paidOn: IsoDate;
  paidOnLabel: string;
  transactionRef: string | null;
  notes: string | null;
}

/** One billing month's rent charge for a resident, derived from the dataset. */
export interface ResidentRentRecord {
  obligationId: string;
  billingMonth: BillingMonth;
  /** e.g. "December 2026". */
  monthLabel: string;
  dueDate: IsoDate;
  dueDateLabel: string;
  amountDue: number;
  amountDueLabel: string;
  settledAmount: number;
  outstandingAmount: number;
  outstandingLabel: string;
  status: ResidentRentRecordStatus;
  /** Badge text: "Paid", "Partially paid", "Pending" or "Overdue". */
  statusLabel: string;
  /** Full timing sentence for unpaid rent, e.g. "Overdue by 3 days". */
  statusDetail: string | null;
  /** Latest settled payment date, when at least one payment has cleared. */
  settledOnLabel: string | null;
  settledMethod: PaymentMethod | null;
  /** All payment attempts applied to this obligation, newest first. */
  attempts: ResidentPaymentAttempt[];
}

export interface ResidentRentSummary {
  totalBilled: number;
  totalBilledLabel: string;
  totalPaid: number;
  totalPaidLabel: string;
  outstandingTotal: number;
  outstandingTotalLabel: string;
  /** Number of billing months with an unpaid balance. */
  outstandingMonths: number;
  obligationCount: number;
  settledCount: number;
}

export interface ResidentDetailSnapshot {
  isDemo: boolean;
  asOfDate: IsoDate;
  asOfDateLabel: string;
  resident: ResidentListItem;
  rentSummary: ResidentRentSummary;
  /** Rent charges newest billing month first. Empty when nothing is billed yet. */
  rentHistory: ResidentRentRecord[];
}

export type ResidentMutationErrorCode =
  | "validation"
  | "room-conflict"
  | "not-found"
  | "already-inactive"
  | "has-financial-records"
  | "unexpected";

export interface ResidentMutationSuccess {
  ok: true;
  residentId: string;
  name: string;
  roomNumber: string;
}

export interface ResidentMutationFailure {
  ok: false;
  code: ResidentMutationErrorCode;
  message: string;
  fieldErrors?: ResidentFieldErrors;
}

export type ResidentMutationResult =
  | ResidentMutationSuccess
  | ResidentMutationFailure;
