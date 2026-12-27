"use client";

import { Loader2, Search, X } from "lucide-react";
import { useRouter } from "next/navigation";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  useTransition,
  type FormEvent,
} from "react";

import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import {
  buildPaymentsHref,
  OBLIGATION_STATUS_FILTER_OPTIONS,
  OBLIGATIONS_SORT_OPTIONS,
} from "@/lib/payments-url";
import { cn } from "@/lib/utils";
import type {
  ObligationFilters,
  ObligationsSortKey,
  ObligationStatusFilter,
} from "@/types/payments";
import type { BillingMonth } from "@/types/rent";

export interface ObligationsToolbarProps {
  /** Month the obligations belong to; preserved in every URL update. */
  selectedMonth: BillingMonth;
  filters: ObligationFilters;
  /** Rows matching the current search and status filter across all pages. */
  matchingCount: number;
  /** Total obligations for the month before search/status filtering. */
  monthCount: number;
}

const SEARCH_DEBOUNCE_MS = 300;

/**
 * Search, status filter and sort controls for the rent obligations table.
 * Every change updates the URL (`q`, `status`, `sort`, resetting to page 1)
 * while keeping the selected billing month, which the server page turns into
 * a fresh snapshot. Typing is debounced; Enter applies immediately.
 */
export function ObligationsToolbar({
  selectedMonth,
  filters,
  matchingCount,
  monthCount,
}: ObligationsToolbarProps) {
  const router = useRouter();
  const [queryInput, setQueryInput] = useState(filters.query);
  const [isDebouncing, setIsDebouncing] = useState(false);
  const [isPending, startTransition] = useTransition();

  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const requestedQueryRef = useRef(filters.query);
  const inputRef = useRef<HTMLInputElement>(null);

  const clearTimer = useCallback(() => {
    if (timerRef.current !== null) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  useEffect(() => clearTimer, [clearTimer]);

  // Adopt URL-driven changes (back/forward, "Clear filters" link) once no
  // search request of our own is pending, so typing is never overwritten.
  useEffect(() => {
    if (isDebouncing || isPending) return;
    if (filters.query !== requestedQueryRef.current) {
      requestedQueryRef.current = filters.query;
      setQueryInput(filters.query);
    }
  }, [filters.query, isDebouncing, isPending]);

  const navigate = useCallback(
    (next: {
      query?: string;
      status?: ObligationStatusFilter;
      sort?: ObligationsSortKey;
    }) => {
      clearTimer();
      setIsDebouncing(false);

      const query = (next.query ?? queryInput).trim();
      const status = next.status ?? filters.status;
      const sort = next.sort ?? filters.sort;

      requestedQueryRef.current = query;

      const href = buildPaymentsHref({
        month: selectedMonth,
        query,
        status,
        sort,
        page: 1,
      });
      const currentHref = buildPaymentsHref({
        month: selectedMonth,
        query: filters.query,
        status: filters.status,
        sort: filters.sort,
        page: 1,
      });
      if (href === currentHref) return;

      startTransition(() => {
        router.replace(href, { scroll: false });
      });
    },
    [
      clearTimer,
      filters.query,
      filters.sort,
      filters.status,
      queryInput,
      router,
      selectedMonth,
    ],
  );

  function handleQueryChange(value: string) {
    setQueryInput(value);
    clearTimer();

    const trimmed = value.trim();
    if (trimmed === filters.query) {
      setIsDebouncing(false);
      return;
    }

    setIsDebouncing(true);
    timerRef.current = setTimeout(() => {
      timerRef.current = null;
      setIsDebouncing(false);
      navigate({ query: trimmed });
    }, SEARCH_DEBOUNCE_MS);
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    navigate({ query: queryInput });
  }

  function handleClearQuery() {
    setQueryInput("");
    navigate({ query: "" });
    inputRef.current?.focus();
  }

  const isBusy = isPending || isDebouncing;
  const hasQueryInput = queryInput.length > 0;

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
        <form
          role="search"
          onSubmit={handleSubmit}
          className="w-full lg:max-w-md"
        >
          <Input
            inputRef={inputRef}
            type="search"
            name="q"
            aria-label="Search rent obligations by resident or room"
            placeholder="Search by resident or room…"
            autoComplete="off"
            enterKeyHint="search"
            value={queryInput}
            onChange={(event) => handleQueryChange(event.target.value)}
            leadingIcon={<Search className="size-4" />}
            trailingAdornment={
              isBusy || hasQueryInput ? (
                <span className="flex items-center gap-0.5">
                  {isBusy ? (
                    <Loader2
                      className="size-4 animate-spin text-ink-subtle motion-reduce:animate-none"
                      aria-hidden="true"
                    />
                  ) : null}
                  {hasQueryInput ? (
                    <button
                      type="button"
                      onClick={handleClearQuery}
                      aria-label="Clear search"
                      className="inline-flex size-7 items-center justify-center rounded-md text-ink-subtle transition-colors hover:bg-slate-100 hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600"
                    >
                      <X className="size-4" aria-hidden="true" />
                    </button>
                  ) : null}
                </span>
              ) : undefined
            }
            className={cn(hasQueryInput && isBusy && "pr-16")}
          />
        </form>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
          <Select
            label="Payment status"
            name="status"
            value={filters.status}
            onChange={(event) =>
              navigate({
                status: event.target.value as ObligationStatusFilter,
              })
            }
            containerClassName="w-full sm:w-48"
          >
            {OBLIGATION_STATUS_FILTER_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </Select>

          <Select
            label="Sort by"
            name="sort"
            value={filters.sort}
            onChange={(event) =>
              navigate({ sort: event.target.value as ObligationsSortKey })
            }
            containerClassName="w-full sm:w-64"
          >
            {OBLIGATIONS_SORT_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </Select>
        </div>
      </div>

      <p role="status" aria-live="polite" className="sr-only">
        {isBusy
          ? "Updating rent obligations…"
          : `${matchingCount} of ${monthCount} ${
              monthCount === 1 ? "obligation" : "obligations"
            } shown.`}
      </p>
    </div>
  );
}
