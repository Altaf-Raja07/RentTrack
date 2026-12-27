"use client";

import {
  ChevronLeft,
  ChevronRight,
  Eye,
  IndianRupee,
  ReceiptText,
  SearchX,
} from "lucide-react";
import Link from "next/link";
import { useRef, type ReactNode } from "react";

import { ResidentAvatar } from "@/components/residents/ResidentAvatar";
import { Badge } from "@/components/ui/Badge";
import { Button, buttonStyles } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { buildPaymentsHref } from "@/lib/payments-url";
import { cn } from "@/lib/utils";
import { obligationStatusBadge } from "@/components/payments/status";
import type {
  ObligationRow,
  PaymentsOverviewSnapshot,
} from "@/types/payments";

export interface ObligationsListProps {
  snapshot: PaymentsOverviewSnapshot;
  onRecordPayment: (row: ObligationRow) => void;
  onGenerateRent: () => void;
}

const iconActionClassName =
  "inline-flex size-8 shrink-0 items-center justify-center rounded-lg text-ink-muted transition-colors hover:bg-slate-100 hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600";

function scrollToList(listElement: HTMLElement | null) {
  if (!listElement) return;
  const prefersReducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)",
  ).matches;
  listElement.scrollIntoView({
    behavior: prefersReducedMotion ? "auto" : "smooth",
    block: "start",
  });
}

function attemptLabel(count: number): string {
  return `${count} payment ${count === 1 ? "attempt" : "attempts"}`;
}

/**
 * Rent obligations for the selected billing month: a full table from 2xl up,
 * stacked cards on smaller screens, pagination and honest empty states.
 * Presentation only — every figure/status comes from the server snapshot.
 */
export function ObligationsList({
  snapshot,
  onRecordPayment,
  onGenerateRent,
}: ObligationsListProps) {
  const { obligations, obligationPagination, obligationFilters, summary } =
    snapshot;
  const listRef = useRef<HTMLDivElement>(null);

  const pageHref = (page: number) =>
    buildPaymentsHref({
      month: snapshot.selectedMonth,
      query: obligationFilters.query,
      status: obligationFilters.status,
      sort: obligationFilters.sort,
      page,
    });

  const clearFiltersHref = buildPaymentsHref({
    month: snapshot.selectedMonth,
    sort: obligationFilters.sort,
  });

  const hasQuery = obligationFilters.query.length > 0;
  const hasStatusFilter = obligationFilters.status !== "all";
  const hasFilters = hasQuery || hasStatusFilter;

  let emptyState: ReactNode = null;
  if (obligations.length === 0) {
    if (summary.obligationCount === 0 && !hasFilters) {
      emptyState = (
        <EmptyState
          icon={ReceiptText}
          title={`No rent obligations for ${snapshot.selectedMonthLabel}`}
          description="Generate monthly rent for active residents to start billing this month. Obligations are created only after you review and confirm the list."
          action={
            <Button onClick={onGenerateRent}>
              <ReceiptText className="size-4" aria-hidden="true" />
              Generate rent
            </Button>
          }
        />
      );
    } else {
      let description: string;
      if (hasQuery && hasStatusFilter) {
        description = `No ${obligationFilters.status.replace("-", " ")} obligations match “${obligationFilters.query}” for ${snapshot.selectedMonthLabel}. Try a different resident or room, or clear the filters.`;
      } else if (hasQuery) {
        description = `No obligations for ${snapshot.selectedMonthLabel} match “${obligationFilters.query}”. Try a different resident name or room number.`;
      } else if (summary.obligationCount === 0) {
        description = `There are no rent obligations for ${snapshot.selectedMonthLabel} yet. Generate rent first, then filter the list.`;
      } else {
        description = `No obligations for ${snapshot.selectedMonthLabel} are marked ${obligationFilters.status.replace("-", " ")} right now. Clear the filter to see every obligation.`;
      }

      emptyState = (
        <EmptyState
          icon={SearchX}
          title="No obligations found"
          description={description}
          action={
            <Link
              href={clearFiltersHref}
              className={buttonStyles({ variant: "secondary", size: "sm" })}
            >
              Clear filters
            </Link>
          }
        />
      );
    }
  }

  return (
    <Card className="overflow-hidden">
      <div ref={listRef} className="scroll-mt-24">
        {obligations.length === 0 ? (
          emptyState
        ) : (
          <>
            {/* Full table (2xl and up) */}
            <div className="hidden overflow-x-auto 2xl:block">
              <table className="w-full min-w-[1000px] text-left text-sm">
                <caption className="sr-only">
                  Rent obligations matching the current search, status filter
                  and sort order for {snapshot.selectedMonthLabel}. Amount
                  paid counts only paid, verified payments.
                </caption>
                <thead>
                  <tr className="border-b border-line">
                    <th
                      scope="col"
                      className="py-3 pl-6 pr-3 text-[0.6875rem] font-semibold uppercase tracking-[0.08em] text-ink-subtle"
                    >
                      Resident
                    </th>
                    <th
                      scope="col"
                      className="px-3 py-3 text-[0.6875rem] font-semibold uppercase tracking-[0.08em] text-ink-subtle"
                    >
                      Room
                    </th>
                    <th
                      scope="col"
                      className="px-3 py-3 text-[0.6875rem] font-semibold uppercase tracking-[0.08em] text-ink-subtle"
                    >
                      Billing Month
                    </th>
                    <th
                      scope="col"
                      className="px-3 py-3 text-[0.6875rem] font-semibold uppercase tracking-[0.08em] text-ink-subtle"
                    >
                      Rent Amount
                    </th>
                    <th
                      scope="col"
                      className="px-3 py-3 text-[0.6875rem] font-semibold uppercase tracking-[0.08em] text-ink-subtle"
                    >
                      Amount Paid
                    </th>
                    <th
                      scope="col"
                      className="px-3 py-3 text-[0.6875rem] font-semibold uppercase tracking-[0.08em] text-ink-subtle"
                    >
                      Outstanding
                    </th>
                    <th
                      scope="col"
                      className="px-3 py-3 text-[0.6875rem] font-semibold uppercase tracking-[0.08em] text-ink-subtle"
                    >
                      Due Date
                    </th>
                    <th
                      scope="col"
                      className="px-3 py-3 text-[0.6875rem] font-semibold uppercase tracking-[0.08em] text-ink-subtle"
                    >
                      Status
                    </th>
                    <th
                      scope="col"
                      className="py-3 pl-3 pr-6 text-right text-[0.6875rem] font-semibold uppercase tracking-[0.08em] text-ink-subtle"
                    >
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {obligations.map((row) => (
                    <tr
                      key={row.id}
                      className="align-middle transition-colors hover:bg-slate-50/70"
                    >
                      <th scope="row" className="py-3.5 pl-6 pr-3 font-normal">
                        <div className="flex items-center gap-3">
                          <ResidentAvatar initials={row.residentInitials} />
                          <div className="min-w-0">
                            <Link
                              href={`/residents/${row.residentId}`}
                              className="block max-w-44 truncate rounded font-medium text-ink underline-offset-4 transition-colors hover:text-brand-700 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600"
                            >
                              {row.residentName}
                            </Link>
                            {row.paymentAttemptCount > 0 ? (
                              <p className="mt-0.5 text-xs text-ink-subtle">
                                {attemptLabel(row.paymentAttemptCount)}
                              </p>
                            ) : null}
                          </div>
                        </div>
                      </th>
                      <td className="whitespace-nowrap px-3 py-3.5 text-ink-muted">
                        Room {row.roomNumber}
                      </td>
                      <td className="whitespace-nowrap px-3 py-3.5 text-ink-muted">
                        {row.billingMonthLabel}
                      </td>
                      <td className="whitespace-nowrap px-3 py-3.5 font-medium text-ink tabular-nums">
                        {row.amountDueLabel}
                      </td>
                      <td className="whitespace-nowrap px-3 py-3.5 text-ink-muted tabular-nums">
                        {row.amountPaidLabel}
                      </td>
                      <td
                        className={cn(
                          "whitespace-nowrap px-3 py-3.5 font-medium tabular-nums",
                          row.outstanding > 0
                            ? "text-ink"
                            : "text-ink-subtle",
                        )}
                      >
                        {row.outstandingLabel}
                      </td>
                      <td className="whitespace-nowrap px-3 py-3.5 text-ink-muted">
                        {row.dueDateLabel}
                      </td>
                      <td className="px-3 py-3.5">
                        <Badge variant={obligationStatusBadge[row.status]}>
                          {row.statusLabel}
                        </Badge>
                        {row.statusDetail ? (
                          <p className="mt-1 whitespace-nowrap text-[0.6875rem] leading-4 text-ink-subtle">
                            {row.statusDetail}
                          </p>
                        ) : null}
                      </td>
                      <td className="py-3.5 pl-3 pr-6">
                        <div className="flex items-center justify-end gap-1.5">
                          {row.canRecordPayment ? (
                            <Button
                              variant="secondary"
                              size="sm"
                              onClick={() => onRecordPayment(row)}
                              aria-label={`Record payment for ${row.residentName}`}
                            >
                              <IndianRupee
                                className="size-3.5"
                                aria-hidden="true"
                              />
                              Record payment
                            </Button>
                          ) : null}
                          <Link
                            href={`/residents/${row.residentId}`}
                            aria-label={`View resident details for ${row.residentName}`}
                            title="View resident details"
                            className={iconActionClassName}
                          >
                            <Eye className="size-4" aria-hidden="true" />
                          </Link>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Laptop, tablet and mobile cards (below 2xl) */}
            <ul className="divide-y divide-line 2xl:hidden">
              {obligations.map((row) => (
                <li key={row.id} className="p-4 sm:p-5">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-3">
                      <ResidentAvatar initials={row.residentInitials} />
                      <div className="min-w-0">
                        <Link
                          href={`/residents/${row.residentId}`}
                          className="block truncate rounded font-medium text-ink underline-offset-4 transition-colors hover:text-brand-700 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600"
                        >
                          {row.residentName}
                        </Link>
                        <p className="mt-0.5 text-xs text-ink-subtle">
                          Room {row.roomNumber}
                          {row.paymentAttemptCount > 0
                            ? ` · ${attemptLabel(row.paymentAttemptCount)}`
                            : ""}
                        </p>
                      </div>
                    </div>
                    <Badge
                      variant={obligationStatusBadge[row.status]}
                      className="shrink-0"
                    >
                      {row.statusLabel}
                    </Badge>
                  </div>

                  <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2.5 text-sm sm:grid-cols-3">
                    <div>
                      <dt className="text-xs text-ink-subtle">Billing Month</dt>
                      <dd className="mt-0.5 text-ink-muted">
                        {row.billingMonthLabel}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs text-ink-subtle">Rent Amount</dt>
                      <dd className="mt-0.5 font-medium text-ink tabular-nums">
                        {row.amountDueLabel}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs text-ink-subtle">Amount Paid</dt>
                      <dd className="mt-0.5 text-ink-muted tabular-nums">
                        {row.amountPaidLabel}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs text-ink-subtle">Outstanding</dt>
                      <dd
                        className={cn(
                          "mt-0.5 font-medium tabular-nums",
                          row.outstanding > 0
                            ? "text-ink"
                            : "text-ink-subtle",
                        )}
                      >
                        {row.outstandingLabel}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs text-ink-subtle">Due Date</dt>
                      <dd className="mt-0.5 text-ink-muted">
                        {row.dueDateLabel}
                        {row.statusDetail ? (
                          <span className="block text-xs text-ink-subtle">
                            {row.statusDetail}
                          </span>
                        ) : null}
                      </dd>
                    </div>
                  </dl>

                  <div className="mt-3.5 flex flex-wrap items-center gap-2">
                    {row.canRecordPayment ? (
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={() => onRecordPayment(row)}
                        aria-label={`Record payment for ${row.residentName}`}
                      >
                        <IndianRupee
                          className="size-3.5"
                          aria-hidden="true"
                        />
                        Record payment
                      </Button>
                    ) : null}
                    <Link
                      href={`/residents/${row.residentId}`}
                      className={buttonStyles({ variant: "secondary", size: "sm" })}
                      aria-label={`View resident details for ${row.residentName}`}
                    >
                      <Eye className="size-3.5" aria-hidden="true" />
                      Resident details
                    </Link>
                  </div>
                </li>
              ))}
            </ul>
          </>
        )}
      </div>

      {obligationPagination.totalItems > 0 ? (
        <div className="flex flex-col items-center justify-between gap-3 border-t border-line px-4 py-4 sm:flex-row sm:px-6">
          <p className="text-sm text-ink-muted">
            Showing{" "}
            <span className="font-medium text-ink tabular-nums">
              {obligationPagination.firstItemIndex}–
              {obligationPagination.lastItemIndex}
            </span>{" "}
            of{" "}
            <span className="font-medium text-ink tabular-nums">
              {obligationPagination.totalItems}
            </span>{" "}
            {obligationPagination.totalItems === 1
              ? "obligation"
              : "obligations"}
          </p>

          {obligationPagination.totalPages > 1 ? (
            <nav
              aria-label="Rent obligations pagination"
              className="flex items-center gap-2"
            >
              {obligationPagination.page > 1 ? (
                <Link
                  href={pageHref(obligationPagination.page - 1)}
                  scroll={false}
                  onClick={() => scrollToList(listRef.current)}
                  className={buttonStyles({ variant: "secondary", size: "sm" })}
                >
                  <ChevronLeft className="size-4" aria-hidden="true" />
                  Previous
                </Link>
              ) : (
                <span
                  aria-disabled="true"
                  className={buttonStyles({
                    variant: "secondary",
                    size: "sm",
                    className: "pointer-events-none opacity-50",
                  })}
                >
                  <ChevronLeft className="size-4" aria-hidden="true" />
                  Previous
                </span>
              )}

              <span className="px-1 text-sm text-ink-muted tabular-nums">
                Page {obligationPagination.page} of{" "}
                {obligationPagination.totalPages}
              </span>

              {obligationPagination.page < obligationPagination.totalPages ? (
                <Link
                  href={pageHref(obligationPagination.page + 1)}
                  scroll={false}
                  onClick={() => scrollToList(listRef.current)}
                  className={buttonStyles({ variant: "secondary", size: "sm" })}
                >
                  Next
                  <ChevronRight className="size-4" aria-hidden="true" />
                </Link>
              ) : (
                <span
                  aria-disabled="true"
                  className={buttonStyles({
                    variant: "secondary",
                    size: "sm",
                    className: "pointer-events-none opacity-50",
                  })}
                >
                  Next
                  <ChevronRight className="size-4" aria-hidden="true" />
                </span>
              )}
            </nav>
          ) : null}
        </div>
      ) : null}
    </Card>
  );
}
