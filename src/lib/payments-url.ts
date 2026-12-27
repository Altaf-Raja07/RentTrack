import type {
  ObligationsSortKey,
  ObligationStatusFilter,
} from "@/types/payments";

/** Obligations shown per page in the Rent & Payments table. */
export const PAYMENTS_PAGE_SIZE = 10;

export const DEFAULT_OBLIGATIONS_SORT: ObligationsSortKey = "resident-asc";

export const OBLIGATIONS_SORT_OPTIONS: readonly {
  value: ObligationsSortKey;
  label: string;
}[] = [
  { value: "resident-asc", label: "Resident (A–Z)" },
  { value: "due-asc", label: "Due date (earliest first)" },
  { value: "due-desc", label: "Due date (latest first)" },
  { value: "amount-desc", label: "Rent amount (high to low)" },
  { value: "outstanding-desc", label: "Outstanding (high to low)" },
];

const SORT_KEYS = new Set<string>(
  OBLIGATIONS_SORT_OPTIONS.map((option) => option.value),
);

export function isObligationsSortKey(
  value: unknown,
): value is ObligationsSortKey {
  return typeof value === "string" && SORT_KEYS.has(value);
}

const OBLIGATION_STATUS_FILTERS = new Set<string>([
  "all",
  "paid",
  "partially-paid",
  "pending",
  "overdue",
]);

export function isObligationStatusFilter(
  value: unknown,
): value is ObligationStatusFilter {
  return typeof value === "string" && OBLIGATION_STATUS_FILTERS.has(value);
}

export const OBLIGATION_STATUS_FILTER_OPTIONS: readonly {
  value: ObligationStatusFilter;
  label: string;
}[] = [
  { value: "all", label: "All statuses" },
  { value: "paid", label: "Paid" },
  { value: "partially-paid", label: "Partially paid" },
  { value: "pending", label: "Pending" },
  { value: "overdue", label: "Overdue" },
];

export interface PaymentsUrlState {
  /** `YYYY-MM`; omitted when the default (latest billed) month is wanted. */
  month?: string | null;
  query: string;
  status: ObligationStatusFilter;
  sort: ObligationsSortKey;
  page: number;
}

/**
 * Build a `/payments` URL from page state. Defaults are omitted so shared
 * links stay short; an explicit month is kept when provided so filters keep
 * the same overview month.
 */
export function buildPaymentsHref(state: Partial<PaymentsUrlState>): string {
  const params = new URLSearchParams();

  if (state.month) params.set("month", state.month);
  const query = state.query?.trim();
  if (query) params.set("q", query);
  if (state.status && state.status !== "all") {
    params.set("status", state.status);
  }
  if (state.sort && state.sort !== DEFAULT_OBLIGATIONS_SORT) {
    params.set("sort", state.sort);
  }
  if (state.page && state.page > 1) params.set("page", String(state.page));

  const search = params.toString();
  return search ? `/payments?${search}` : "/payments";
}
