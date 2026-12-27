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
import { buildResidentsHref, RESIDENTS_SORT_OPTIONS } from "@/lib/residents-url";
import { cn } from "@/lib/utils";
import type {
  ResidentsListFilters,
  ResidentsSummary,
  ResidentsSortKey,
  ResidentStatusFilter,
} from "@/types/residents";

export interface ResidentsToolbarProps {
  filters: ResidentsListFilters;
  /** Unfiltered counts used in the status filter labels. */
  summary: ResidentsSummary;
  /** Total rows matching the current search and status filter (all pages). */
  matchingCount: number;
}

const SEARCH_DEBOUNCE_MS = 300;

const STATUS_OPTIONS: readonly {
  value: ResidentStatusFilter;
  label: string;
}[] = [
  { value: "all", label: "All" },
  { value: "active", label: "Active" },
  { value: "inactive", label: "Inactive" },
];

/**
 * Search, status filter and sort controls for the residents list.
 *
 * Every change updates the URL (`q`, `status`, `sort`, resetting to page 1),
 * which the server page turns into a fresh snapshot. Typing is debounced so
 * the list does not reload on every keystroke; Enter or "Clear" applies
 * immediately. Local input state is kept while a request is in flight so
 * typing is never overwritten by an older response.
 */
export function ResidentsToolbar({
  filters,
  summary,
  matchingCount,
}: ResidentsToolbarProps) {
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
  // search request of our own is pending — so typing is never overwritten by
  // a slower response to an earlier keystroke.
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
      status?: ResidentStatusFilter;
      sort?: ResidentsSortKey;
    }) => {
      clearTimer();
      setIsDebouncing(false);

      const query = (next.query ?? queryInput).trim();
      const status = next.status ?? filters.status;
      const sort = next.sort ?? filters.sort;

      requestedQueryRef.current = query;

      const href = buildResidentsHref({ query, status, sort, page: 1 });
      const currentHref = buildResidentsHref({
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
    [clearTimer, filters.query, filters.sort, filters.status, queryInput, router],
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

  const statusCounts: Record<ResidentStatusFilter, number> = {
    all: summary.total,
    active: summary.active,
    inactive: summary.inactive,
  };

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
            aria-label="Search residents by name, phone number or room"
            placeholder="Search by name, phone or room…"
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

        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between lg:shrink-0 lg:justify-end">
          <div className="flex flex-col gap-1.5">
            <span
              id="residents-status-filter-label"
              className="text-sm font-medium leading-5 text-ink"
            >
              Occupancy status
            </span>
            <div
              role="group"
              aria-labelledby="residents-status-filter-label"
              className="inline-flex rounded-lg border border-line bg-white p-1 shadow-xs"
            >
              {STATUS_OPTIONS.map((option) => {
                const isSelected = filters.status === option.value;
                return (
                  <button
                    key={option.value}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => navigate({ status: option.value })}
                    className={cn(
                      "inline-flex h-8 flex-1 items-center justify-center gap-1.5 rounded-md px-3 text-xs font-medium whitespace-nowrap transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 sm:flex-none",
                      isSelected
                        ? "bg-brand-600 text-white shadow-xs"
                        : "text-ink-muted hover:bg-slate-100 hover:text-ink",
                    )}
                  >
                    {option.label}
                    <span
                      className={cn(
                        "rounded-full px-1.5 py-px text-[0.6875rem] tabular-nums",
                        isSelected
                          ? "bg-white/20 text-white"
                          : "bg-slate-100 text-ink-subtle",
                      )}
                    >
                      {statusCounts[option.value]}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <Select
            label="Sort by"
            value={filters.sort}
            onChange={(event) =>
              navigate({ sort: event.target.value as ResidentsSortKey })
            }
            containerClassName="w-full sm:w-60"
          >
            {RESIDENTS_SORT_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </Select>
        </div>
      </div>

      <p role="status" aria-live="polite" className="sr-only">
        {isBusy
          ? "Updating residents list…"
          : `${matchingCount} ${matchingCount === 1 ? "resident" : "residents"} found.`}
      </p>
    </div>
  );
}
