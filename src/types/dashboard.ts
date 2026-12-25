import type {
  BillingMonth,
  IsoDate,
  PaymentMethod,
  PaymentStatus,
  RentUrgency,
} from "@/types/rent";

export type { RentUrgency } from "@/types/rent";

/**
 * Dashboard view models.
 *
 * Everything here is produced by the dashboard data service from raw domain
 * records (`src/types/rent.ts`), so UI components never calculate business
 * rules or totals themselves.
 */

/** One bar pair in the monthly collection chart. */
export interface MonthlyCollectionPoint {
  month: BillingMonth;
  /** Short axis label, e.g. "Dec". */
  monthLabel: string;
  /** Full label for tooltips and screen readers, e.g. "December 2026". */
  fullLabel: string;
  collected: number;
  pending: number;
  billed: number;
  /** False for months with no rent obligations (no transactions). */
  hasActivity: boolean;
  isSelected: boolean;
}

/** An unpaid rent obligation for the selected month. */
export interface UpcomingRentItem {
  /** Rent obligation id. */
  id: string;
  residentName: string;
  roomNumber: string;
  /** Outstanding balance in whole rupees. */
  amount: number;
  dueDate: IsoDate;
  /** Short due date, e.g. "22 Dec" (includes the year when it differs). */
  dueDateLabel: string;
  status: RentUrgency;
  /** Full sentence for tooltips, e.g. "Overdue by 3 days". */
  timingLabel: string;
  /** Compact status label for the badge, e.g. "Overdue · 3 days". */
  badgeLabel: string;
  /** Negative when past due, 0 when due on the reference date. */
  daysUntilDue: number;
}

/** A recent payment transaction shown in the Recent payments section. */
export interface RecentPayment {
  id: string;
  residentName: string;
  roomNumber: string;
  amount: number;
  method: PaymentMethod;
  status: PaymentStatus;
  /** Display label for the payment status, e.g. "Paid". */
  statusLabel: string;
  paidOn: IsoDate;
  /** e.g. "24 Dec 2026". */
  paidOnLabel: string;
  /** e.g. "24 Dec". */
  paidOnShortLabel: string;
}

export interface DashboardStats {
  /** Residents active at the end of the selected month. */
  totalResidents: number;
  newResidentsThisMonth: number;
  rentBilled: number;
  rentCollected: number;
  rentPending: number;
  /** Residents with an outstanding balance for the selected month. */
  residentsPending: number;
  overdueAmount: number;
  overdueCount: number;
  /** Collected share of billed rent, rounded; null when nothing was billed. */
  collectionRatePercent: number | null;
}

export interface MonthOption {
  month: BillingMonth;
  /** e.g. "December 2026". */
  label: string;
  /** e.g. "Dec 2026". */
  shortLabel: string;
}

/** Everything the dashboard needs for one selected billing month. */
export interface DashboardSnapshot {
  isDemo: boolean;
  asOfDate: IsoDate;
  /** e.g. "25 Dec 2026". */
  asOfDateLabel: string;
  selectedMonth: BillingMonth;
  /** e.g. "December 2026". */
  selectedMonthLabel: string;
  /** e.g. "Dec 2026". */
  selectedMonthShortLabel: string;
  /** Billing months with rent obligations, newest first. */
  availableMonths: MonthOption[];
  stats: DashboardStats;
  monthlyCollection: MonthlyCollectionPoint[];
  upcomingRent: UpcomingRentItem[];
  recentPayments: RecentPayment[];
}
