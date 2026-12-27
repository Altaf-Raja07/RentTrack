"use client";

import {
  ChevronLeft,
  ChevronRight,
  Eye,
  Pencil,
  Plus,
  SearchX,
  Trash2,
  UserX,
  Users,
} from "lucide-react";
import Link from "next/link";
import { useRef, type ReactNode } from "react";

import { ResidentAvatar } from "@/components/residents/ResidentAvatar";
import { ResidentStatusBadge } from "@/components/residents/ResidentStatusBadge";
import { Button, buttonStyles } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { buildResidentsHref } from "@/lib/residents-url";
import { cn } from "@/lib/utils";
import type {
  ResidentListItem,
  ResidentsListSnapshot,
} from "@/types/residents";

export interface ResidentsListProps {
  snapshot: ResidentsListSnapshot;
  onAddResident: () => void;
  onEditResident: (resident: ResidentListItem) => void;
  onDeactivateResident: (resident: ResidentListItem) => void;
  onDeleteResident: (resident: ResidentListItem) => void;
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

/**
 * Residents table (xl and up) with stacked cards below xl, plus pagination
 * and honest empty states. Presentation only — data comes from the snapshot
 * built by the resident service.
 */
export function ResidentsList({
  snapshot,
  onAddResident,
  onEditResident,
  onDeactivateResident,
  onDeleteResident,
}: ResidentsListProps) {
  const { residents, pagination, filters, summary } = snapshot;
  const listRef = useRef<HTMLDivElement>(null);

  const pageHref = (page: number) =>
    buildResidentsHref({
      query: filters.query,
      status: filters.status,
      sort: filters.sort,
      page,
    });

  const hasQuery = filters.query.length > 0;
  const hasStatusFilter = filters.status !== "all";
  const hasFilters = hasQuery || hasStatusFilter;

  let emptyState: ReactNode = null;
  if (residents.length === 0) {
    if (summary.total === 0 && !hasFilters) {
      emptyState = (
        <EmptyState
          icon={Users}
          title="No residents yet"
          description="Add your first resident to start tracking rooms, occupancy, rent plans and contact details in one place."
          action={
            <Button onClick={onAddResident}>
              <Plus className="size-4" aria-hidden="true" />
              Add resident
            </Button>
          }
        />
      );
    } else {
      let description: string;
      if (hasQuery && hasStatusFilter) {
        description = `No ${filters.status} residents match “${filters.query}”. Try a different name, phone number or room, or clear the filters.`;
      } else if (hasQuery) {
        description = `No residents match “${filters.query}”. Try a different name, phone number or room.`;
      } else {
        description = `There are no ${filters.status} residents right now. Clear the filter to see every resident record.`;
      }

      emptyState = (
        <EmptyState
          icon={SearchX}
          title="No residents found"
          description={description}
          action={
            <Link
              href="/residents"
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
        {residents.length === 0 ? (
          emptyState
        ) : (
          <>
            {/* Desktop table (xl and up) */}
            <div className="hidden xl:block">
              <table className="w-full text-left text-sm">
                <caption className="sr-only">
                  Residents matching the current search, filter and sort order.
                  Open a resident&apos;s name for their full profile and rent
                  history.
                </caption>
                <thead>
                  <tr className="border-b border-line">
                    <th
                      scope="col"
                      className="px-6 py-3 text-[0.6875rem] font-semibold uppercase tracking-[0.08em] text-ink-subtle"
                    >
                      Resident
                    </th>
                    <th
                      scope="col"
                      className="px-4 py-3 text-[0.6875rem] font-semibold uppercase tracking-[0.08em] text-ink-subtle"
                    >
                      Room
                    </th>
                    <th
                      scope="col"
                      className="px-4 py-3 text-[0.6875rem] font-semibold uppercase tracking-[0.08em] text-ink-subtle"
                    >
                      Phone
                    </th>
                    <th
                      scope="col"
                      className="px-4 py-3 text-[0.6875rem] font-semibold uppercase tracking-[0.08em] text-ink-subtle"
                    >
                      Monthly Rent
                    </th>
                    <th
                      scope="col"
                      className="px-4 py-3 text-[0.6875rem] font-semibold uppercase tracking-[0.08em] text-ink-subtle"
                    >
                      Joining Date
                    </th>
                    <th
                      scope="col"
                      className="px-4 py-3 text-[0.6875rem] font-semibold uppercase tracking-[0.08em] text-ink-subtle"
                    >
                      Status
                    </th>
                    <th
                      scope="col"
                      className="px-6 py-3 text-right text-[0.6875rem] font-semibold uppercase tracking-[0.08em] text-ink-subtle"
                    >
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {residents.map((resident) => (
                    <tr
                      key={resident.id}
                      className="align-middle transition-colors hover:bg-slate-50/70"
                    >
                      <th scope="row" className="px-6 py-3.5 font-normal">
                        <div className="flex items-center gap-3">
                          <ResidentAvatar
                            initials={resident.initials}
                            status={resident.status}
                          />
                          <div className="min-w-0">
                            <Link
                              href={`/residents/${resident.id}`}
                              className="block truncate rounded font-medium text-ink underline-offset-4 transition-colors hover:text-brand-700 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600"
                            >
                              {resident.name}
                            </Link>
                            {resident.email ? (
                              <p className="mt-0.5 max-w-44 truncate text-xs text-ink-subtle">
                                {resident.email}
                              </p>
                            ) : null}
                          </div>
                        </div>
                      </th>
                      <td className="whitespace-nowrap px-4 py-3.5 text-ink-muted">
                        Room {resident.roomNumber}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3.5">
                        <a
                          href={`tel:${resident.phone}`}
                          className="rounded text-ink-muted underline-offset-4 transition-colors hover:text-brand-700 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600"
                        >
                          {resident.phoneLabel}
                        </a>
                      </td>
                      <td className="whitespace-nowrap px-4 py-3.5 font-medium text-ink tabular-nums">
                        {resident.monthlyRentLabel}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3.5 text-ink-muted">
                        {resident.joinedOnLabel}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3.5">
                        <ResidentStatusBadge
                          status={resident.status}
                          movedOutOnLabel={resident.movedOutOnLabel}
                        />
                      </td>
                      <td className="px-6 py-3.5">
                        <div className="flex items-center justify-end gap-0.5">
                          <Link
                            href={`/residents/${resident.id}`}
                            aria-label={`View details for ${resident.name}`}
                            title="View details"
                            className={iconActionClassName}
                          >
                            <Eye className="size-4" aria-hidden="true" />
                          </Link>
                          <button
                            type="button"
                            onClick={() => onEditResident(resident)}
                            aria-label={`Edit ${resident.name}`}
                            title="Edit resident"
                            className={iconActionClassName}
                          >
                            <Pencil className="size-4" aria-hidden="true" />
                          </button>
                          {resident.status === "active" ? (
                            <button
                              type="button"
                              onClick={() => onDeactivateResident(resident)}
                              aria-label={`Deactivate ${resident.name}`}
                              title="Deactivate resident"
                              className={iconActionClassName}
                            >
                              <UserX className="size-4" aria-hidden="true" />
                            </button>
                          ) : null}
                          {!resident.hasFinancialRecords ? (
                            <button
                              type="button"
                              onClick={() => onDeleteResident(resident)}
                              aria-label={`Delete ${resident.name}`}
                              title="Delete resident"
                              className={cn(
                                iconActionClassName,
                                "text-red-600 hover:bg-red-50 hover:text-red-700 focus-visible:ring-red-600",
                              )}
                            >
                              <Trash2 className="size-4" aria-hidden="true" />
                            </button>
                          ) : null}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Tablet and mobile cards (below xl) */}
            <ul className="divide-y divide-line xl:hidden">
              {residents.map((resident) => (
                <li key={resident.id} className="p-4 sm:p-5">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-3">
                      <ResidentAvatar
                        initials={resident.initials}
                        status={resident.status}
                      />
                      <div className="min-w-0">
                        <Link
                          href={`/residents/${resident.id}`}
                          className="block truncate rounded font-medium text-ink underline-offset-4 transition-colors hover:text-brand-700 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600"
                        >
                          {resident.name}
                        </Link>
                        {resident.email ? (
                          <p className="mt-0.5 truncate text-xs text-ink-subtle">
                            {resident.email}
                          </p>
                        ) : null}
                      </div>
                    </div>
                    <ResidentStatusBadge
                      status={resident.status}
                      movedOutOnLabel={resident.movedOutOnLabel}
                      className="shrink-0"
                    />
                  </div>

                  <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2.5 text-sm sm:grid-cols-4">
                    <div>
                      <dt className="text-xs text-ink-subtle">Room</dt>
                      <dd className="mt-0.5 font-medium text-ink">
                        Room {resident.roomNumber}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs text-ink-subtle">Phone</dt>
                      <dd className="mt-0.5">
                        <a
                          href={`tel:${resident.phone}`}
                          className="rounded text-ink underline-offset-4 transition-colors hover:text-brand-700 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600"
                        >
                          {resident.phoneLabel}
                        </a>
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs text-ink-subtle">
                        Monthly Rent
                      </dt>
                      <dd className="mt-0.5 font-medium text-ink tabular-nums">
                        {resident.monthlyRentLabel}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs text-ink-subtle">
                        Joining Date
                      </dt>
                      <dd className="mt-0.5 text-ink-muted">
                        {resident.joinedOnLabel}
                      </dd>
                    </div>
                  </dl>

                  <div className="mt-3.5 flex flex-wrap items-center gap-2">
                    <Link
                      href={`/residents/${resident.id}`}
                      className={buttonStyles({
                        variant: "secondary",
                        size: "sm",
                      })}
                    >
                      <Eye className="size-3.5" aria-hidden="true" />
                      View details
                    </Link>
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => onEditResident(resident)}
                      aria-label={`Edit ${resident.name}`}
                    >
                      <Pencil className="size-3.5" aria-hidden="true" />
                      Edit
                    </Button>
                    {resident.status === "active" ? (
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={() => onDeactivateResident(resident)}
                        aria-label={`Deactivate ${resident.name}`}
                      >
                        <UserX className="size-3.5" aria-hidden="true" />
                        Deactivate
                      </Button>
                    ) : null}
                    {!resident.hasFinancialRecords ? (
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={() => onDeleteResident(resident)}
                        aria-label={`Delete ${resident.name}`}
                        className="border-red-200 text-red-700 hover:border-red-300 hover:bg-red-50"
                      >
                        <Trash2 className="size-3.5" aria-hidden="true" />
                        Delete
                      </Button>
                    ) : null}
                  </div>
                </li>
              ))}
            </ul>
          </>
        )}
      </div>

      {pagination.totalItems > 0 ? (
        <div className="flex flex-col items-center justify-between gap-3 border-t border-line px-4 py-4 sm:flex-row sm:px-6">
          <p className="text-sm text-ink-muted">
            Showing{" "}
            <span className="font-medium text-ink tabular-nums">
              {pagination.firstItemIndex}–{pagination.lastItemIndex}
            </span>{" "}
            of{" "}
            <span className="font-medium text-ink tabular-nums">
              {pagination.totalItems}
            </span>{" "}
            {pagination.totalItems === 1 ? "resident" : "residents"}
          </p>

          {pagination.totalPages > 1 ? (
            <nav
              aria-label="Residents pagination"
              className="flex items-center gap-2"
            >
              {pagination.page > 1 ? (
                <Link
                  href={pageHref(pagination.page - 1)}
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
                Page {pagination.page} of {pagination.totalPages}
              </span>

              {pagination.page < pagination.totalPages ? (
                <Link
                  href={pageHref(pagination.page + 1)}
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
