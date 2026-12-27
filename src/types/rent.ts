/**
 * Core RentTrack domain models.
 *
 * These types describe the records a real data source (for example Supabase)
 * will eventually provide. Dates and months are stored as calendar strings —
 * never as local-time `Date` objects — so calculations are timezone-safe.
 */

/** Calendar date without time or timezone, formatted as `YYYY-MM-DD`. */
export type IsoDate = string;

/** ISO 8601 timestamp in UTC, formatted as `YYYY-MM-DDTHH:mm:ss.sssZ`. */
export type IsoDateTime = string;

/** Billing month formatted as `YYYY-MM`. */
export type BillingMonth = string;

export type ResidentStatus = "active" | "inactive";

/** How urgently an unpaid rent obligation needs attention. */
export type RentUrgency = "overdue" | "due-soon" | "upcoming";

/** Optional contact to reach if the resident is unavailable. */
export interface EmergencyContact {
  name: string;
  /** Indian mobile number stored in E.164 form, e.g. "+919876543210". */
  phone: string;
}

export interface Resident {
  id: string;
  name: string;
  /** Indian mobile number stored in E.164 form, e.g. "+919876543210". */
  phone: string;
  email?: string | null;
  roomNumber: string;
  /** Agreed monthly rent in whole Indian rupees. */
  monthlyRent: number;
  /** Refundable deposit collected at move-in, in whole Indian rupees. */
  securityDeposit: number;
  joinedOn: IsoDate;
  /** Set when the resident has checked out. */
  movedOutOn?: IsoDate | null;
  status: ResidentStatus;
  emergencyContact?: EmergencyContact | null;
  /** ISO timestamp of when the resident record was created. */
  createdAt: IsoDateTime;
  /** ISO timestamp of the most recent change to the resident record. */
  updatedAt: IsoDateTime;
}

/** Rent charged to one resident for one billing month. */
export interface RentObligation {
  id: string;
  residentId: string;
  billingMonth: BillingMonth;
  /** Amount charged for the month, in whole rupees. */
  amountDue: number;
  dueDate: IsoDate;
}

export type PaymentMethod = "UPI" | "Bank Transfer" | "Cash";

/**
 * - `paid` — money received; counts toward rent collected.
 * - `pending` — initiated but not settled; does not reduce the balance yet.
 * - `failed` — did not go through; does not reduce the balance.
 */
export type PaymentStatus = "paid" | "pending" | "failed";

export interface Payment {
  id: string;
  obligationId: string;
  residentId: string;
  amount: number;
  method: PaymentMethod;
  status: PaymentStatus;
  /** Date the payment was made (or initiated, for pending payments). */
  paidOn: IsoDate;
}

/**
 * Raw records loaded from a data source, plus the reference date used to
 * judge whether rent is overdue or due soon.
 */
export interface RentDataset {
  /** True while the records are clearly labelled sample data. */
  isDemo: boolean;
  /** Reference "today" for date-based statuses, as `YYYY-MM-DD`. */
  asOfDate: IsoDate;
  residents: Resident[];
  rentObligations: RentObligation[];
  payments: Payment[];
}
