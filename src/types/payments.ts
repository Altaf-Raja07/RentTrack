import type { MonthOption } from "@/types/dashboard";
import type {
  BillingMonth,
  IsoDate,
  IsoDateTime,
  ObligationStatus,
  PaymentMethod,
  PaymentStatus,
} from "@/types/rent";

/**
 * Rent & Payments view models, URL state and action contracts.
 *
 * Every number, balance and status in these types is produced by pure
 * functions in `src/lib/payment-calculations.ts` from raw domain records via
 * the shared ledger (`src/lib/rent-ledger.ts`). Components never calculate
 * financial totals or statuses themselves.
 */

export type ObligationStatusFilter = "all" | ObligationStatus;

export type ObligationsSortKey =
  | "resident-asc"
  | "due-asc"
  | "due-desc"
  | "amount-desc"
  | "outstanding-desc";

/** URL-driven state for the payments overview + obligations table. */
export interface PaymentsQuery {
  /** Requested billing month (`YYYY-MM`); null uses the latest billed month. */
  requestedMonth: string | null;
  query: string;
  status: ObligationStatusFilter;
  sort: ObligationsSortKey;
  page: number;
}

/** Raw form state shared by the client payment form and server validation. */
export interface PaymentFormValues {
  obligationId: string;
  amount: string;
  method: string;
  paidOn: string;
  status: string;
  transactionRef: string;
  notes: string;
}

export type PaymentField = keyof PaymentFormValues;
export type PaymentFieldErrors = Partial<Record<PaymentField, string>>;

export interface ObligationStatusBreakdown {
  status: ObligationStatus;
  label: string;
  count: number;
  /** Collected for paid obligations; outstanding for the other statuses. */
  amount: number;
  amountLabel: string;
}

export interface PaymentsSummary {
  totalBilled: number;
  totalBilledLabel: string;
  totalCollected: number;
  totalCollectedLabel: string;
  /** Outstanding on every obligation for the month (includes overdue). */
  totalOutstanding: number;
  totalOutstandingLabel: string;
  /** Outstanding on obligations whose due date has passed. */
  totalOverdue: number;
  totalOverdueLabel: string;
  collectionRatePercent: number | null;
  obligationCount: number;
  /** Obligations past their due date with any balance left. */
  overdueBalanceCount: number;
  /** Distinct residents with an outstanding balance for the month. */
  residentsWithOutstanding: number;
  statusBreakdown: ObligationStatusBreakdown[];
}

export interface ObligationRow {
  id: string;
  residentId: string;
  residentName: string;
  residentInitials: string;
  roomNumber: string;
  billingMonth: BillingMonth;
  billingMonthLabel: string;
  amountDue: number;
  amountDueLabel: string;
  amountPaid: number;
  amountPaidLabel: string;
  outstanding: number;
  outstandingLabel: string;
  dueDate: IsoDate;
  dueDateLabel: string;
  dueDateShortLabel: string;
  status: ObligationStatus;
  statusLabel: string;
  /** Timing sentence when money is still owed, e.g. "Overdue by 3 days". */
  statusDetail: string | null;
  canRecordPayment: boolean;
  paymentAttemptCount: number;
}

export interface ObligationsPagination {
  page: number;
  pageSize: number;
  totalItems: number;
  totalPages: number;
  firstItemIndex: number;
  lastItemIndex: number;
}

export interface ObligationFilters {
  query: string;
  status: ObligationStatusFilter;
  sort: ObligationsSortKey;
}

export interface PaymentRow {
  id: string;
  residentId: string;
  residentName: string;
  residentInitials: string;
  roomNumber: string;
  obligationId: string;
  billingMonth: BillingMonth;
  billingMonthLabel: string;
  amount: number;
  amountLabel: string;
  method: PaymentMethod;
  status: PaymentStatus;
  statusLabel: string;
  paidOn: IsoDate;
  paidOnLabel: string;
  transactionRef: string | null;
  notes: string | null;
  createdAt: IsoDateTime;
  createdAtLabel: string;
}

export interface PaymentActivitySummary {
  totalAttempts: number;
  paidCount: number;
  paidTotal: number;
  paidTotalLabel: string;
  pendingCount: number;
  pendingTotal: number;
  pendingTotalLabel: string;
  failedCount: number;
  failedTotal: number;
  failedTotalLabel: string;
}

/** One outstanding obligation the Record Payment form can target. */
export interface PaymentTargetObligation {
  obligationId: string;
  billingMonth: BillingMonth;
  billingMonthLabel: string;
  amountDue: number;
  amountDueLabel: string;
  amountPaid: number;
  amountPaidLabel: string;
  outstanding: number;
  outstandingLabel: string;
  dueDate: IsoDate;
  dueDateLabel: string;
  status: ObligationStatus;
  statusLabel: string;
}

export interface PaymentTargetResident {
  residentId: string;
  residentName: string;
  initials: string;
  roomNumber: string;
  joinedOn: IsoDate;
  joinedOnLabel: string;
  obligations: PaymentTargetObligation[];
}

export interface GenerationMonthOption {
  month: BillingMonth;
  /** e.g. "January 2027". */
  label: string;
  isCurrent: boolean;
  isUpcoming: boolean;
}

export interface GenerationPreviewItem {
  residentId: string;
  residentName: string;
  initials: string;
  roomNumber: string;
  monthlyRent: number;
  monthlyRentLabel: string;
  joinedOn: IsoDate;
  joinedOnLabel: string;
  joinedDuringMonth: boolean;
  /** e.g. "5 Jan 2027" — the 5th, or the joining date if they joined later. */
  dueDate: IsoDate;
  dueDateLabel: string;
  dueDateAdjustedToJoining: boolean;
}

export interface GenerationSkippedSummary {
  alreadyBilled: number;
  inactive: number;
  notYetJoined: number;
}

export interface RentGenerationPreview {
  month: BillingMonth;
  monthLabel: string;
  items: GenerationPreviewItem[];
  totalAmount: number;
  totalAmountLabel: string;
  skipped: GenerationSkippedSummary;
}

/** Everything the Rent & Payments page needs for one request. */
export interface PaymentsOverviewSnapshot {
  isDemo: boolean;
  asOfDate: IsoDate;
  asOfDateLabel: string;
  selectedMonth: BillingMonth;
  selectedMonthLabel: string;
  selectedMonthShortLabel: string;
  /** Months with at least one rent obligation, newest first. */
  availableMonths: MonthOption[];
  summary: PaymentsSummary;
  obligations: ObligationRow[];
  obligationFilters: ObligationFilters;
  obligationPagination: ObligationsPagination;
  /** Payment attempts for the selected month, newest first. */
  paymentHistory: PaymentRow[];
  paymentActivity: PaymentActivitySummary;
  /** Residents with outstanding obligations that can receive a payment. */
  paymentTargets: PaymentTargetResident[];
  /** Billing months the generator accepts (recent months + next month). */
  generationMonths: GenerationMonthOption[];
}

export type PaymentMutationErrorCode =
  | "validation"
  | "not-found"
  | "unexpected";

export interface PaymentMutationSuccess {
  ok: true;
  paymentId: string;
  residentId: string;
  residentName: string;
  obligationId: string;
  billingMonth: BillingMonth;
  billingMonthLabel: string;
  amount: number;
  amountLabel: string;
  method: PaymentMethod;
  status: PaymentStatus;
  statusLabel: string;
  outstandingBefore: number;
  outstandingAfter: number;
  outstandingAfterLabel: string;
  obligationStatus: ObligationStatus;
}

export interface PaymentMutationFailure {
  ok: false;
  code: PaymentMutationErrorCode;
  message: string;
  fieldErrors?: PaymentFieldErrors;
}

export type PaymentMutationResult =
  | PaymentMutationSuccess
  | PaymentMutationFailure;

export interface RentGenerationSuccess {
  ok: true;
  month: BillingMonth;
  monthLabel: string;
  createdCount: number;
  totalAmount: number;
  totalAmountLabel: string;
}

export interface RentGenerationFailure {
  ok: false;
  code: "validation" | "unexpected";
  message: string;
}

export type RentGenerationResult = RentGenerationSuccess | RentGenerationFailure;

export type RentGenerationPreviewResult =
  | { ok: true; preview: RentGenerationPreview }
  | { ok: false; message: string };
