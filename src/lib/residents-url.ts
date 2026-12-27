import type {
  ResidentsSortKey,
  ResidentStatusFilter,
} from "@/types/residents";

/** Rows shown per page in the residents list. */
export const RESIDENTS_PAGE_SIZE = 10;

export const DEFAULT_RESIDENTS_SORT: ResidentsSortKey = "name-asc";

export const RESIDENTS_SORT_OPTIONS: readonly {
  value: ResidentsSortKey;
  label: string;
}[] = [
  { value: "name-asc", label: "Name (A–Z)" },
  { value: "name-desc", label: "Name (Z–A)" },
  { value: "joined-desc", label: "Joining date (newest first)" },
  { value: "joined-asc", label: "Joining date (oldest first)" },
  { value: "rent-desc", label: "Monthly rent (high to low)" },
  { value: "rent-asc", label: "Monthly rent (low to high)" },
];

const SORT_KEYS = new Set<string>(RESIDENTS_SORT_OPTIONS.map((o) => o.value));

export function isResidentsSortKey(value: unknown): value is ResidentsSortKey {
  return typeof value === "string" && SORT_KEYS.has(value);
}

export function isResidentStatusFilter(
  value: unknown,
): value is ResidentStatusFilter {
  return value === "all" || value === "active" || value === "inactive";
}

export interface ResidentsUrlState {
  query: string;
  status: ResidentStatusFilter;
  sort: ResidentsSortKey;
  page: number;
}

/**
 * Build a `/residents` URL from list state. Defaults are omitted so shared
 * links stay short: no query, `status=all`, `sort=name-asc`, `page=1`.
 */
export function buildResidentsHref(state: Partial<ResidentsUrlState>): string {
  const params = new URLSearchParams();
  const query = state.query?.trim();

  if (query) params.set("q", query);
  if (state.status && state.status !== "all") params.set("status", state.status);
  if (state.sort && state.sort !== DEFAULT_RESIDENTS_SORT) {
    params.set("sort", state.sort);
  }
  if (state.page && state.page > 1) params.set("page", String(state.page));

  const search = params.toString();
  return search ? `/residents?${search}` : "/residents";
}
