import { ArrowUpRight, ReceiptText } from "lucide-react";
import Link from "next/link";

import { Badge, type BadgeVariant } from "@/components/ui/Badge";
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { formatCurrency, getInitials } from "@/lib/format";
import type { RecentPayment } from "@/types/dashboard";
import type { PaymentStatus } from "@/types/rent";

const statusBadge: Record<PaymentStatus, BadgeVariant> = {
  paid: "success",
  pending: "warning",
  failed: "danger",
};

export interface RecentPaymentsProps {
  payments: RecentPayment[];
  /** Selected reporting month, e.g. "December 2026". */
  monthLabel: string;
}

/**
 * Latest payment activity for the selected month, pre-sorted newest first by
 * the data service: a table from `sm` up, stacked rows on mobile.
 */
export function RecentPayments({ payments, monthLabel }: RecentPaymentsProps) {
  return (
    <Card className="overflow-hidden">
      <CardHeader className="flex-row items-start justify-between gap-4">
        <div className="min-w-0 space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <CardTitle>Recent payments</CardTitle>
            <Badge variant="outline">Demo</Badge>
          </div>
          <CardDescription>
            Latest payment activity for {monthLabel}.
          </CardDescription>
        </div>
        <Link
          href="/payments"
          className="inline-flex shrink-0 items-center gap-1 rounded text-sm font-medium text-brand-700 transition-colors hover:text-brand-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 focus-visible:ring-offset-2"
        >
          View all
          <ArrowUpRight className="size-4" aria-hidden="true" />
        </Link>
      </CardHeader>

      {payments.length === 0 ? (
        <EmptyState
          icon={ReceiptText}
          title="No payments yet"
          description={`Payments recorded for ${monthLabel} will appear here so you can review recent activity at a glance.`}
        />
      ) : (
        <>
          {/* Tablet and desktop */}
          <div className="hidden sm:block">
            <table className="w-full text-left text-sm">
              <caption className="sr-only">
                Recent rent payments for {monthLabel} (demo data)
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
                    Amount
                  </th>
                  <th
                    scope="col"
                    className="hidden px-4 py-3 text-[0.6875rem] font-semibold uppercase tracking-[0.08em] text-ink-subtle lg:table-cell"
                  >
                    Method
                  </th>
                  <th
                    scope="col"
                    className="px-4 py-3 text-[0.6875rem] font-semibold uppercase tracking-[0.08em] text-ink-subtle"
                  >
                    Date
                  </th>
                  <th
                    scope="col"
                    className="px-6 py-3 text-right text-[0.6875rem] font-semibold uppercase tracking-[0.08em] text-ink-subtle"
                  >
                    Status
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {payments.map((payment) => (
                  <tr
                    key={payment.id}
                    className="transition-colors hover:bg-slate-50/70"
                  >
                    <th scope="row" className="px-6 py-3.5 font-normal">
                      <div className="flex items-center gap-3">
                        <span
                          aria-hidden="true"
                          className="flex size-8 shrink-0 items-center justify-center rounded-full bg-slate-100 text-[0.6875rem] font-semibold text-ink-muted ring-1 ring-inset ring-line"
                        >
                          {getInitials(payment.residentName)}
                        </span>
                        <div className="min-w-0">
                          <p className="truncate font-medium text-ink">
                            {payment.residentName}
                          </p>
                          <p className="mt-0.5 text-xs text-ink-subtle">
                            Room {payment.roomNumber}
                          </p>
                        </div>
                      </div>
                    </th>
                    <td className="whitespace-nowrap px-4 py-3.5 font-medium text-ink tabular-nums">
                      {formatCurrency(payment.amount)}
                    </td>
                    <td className="hidden whitespace-nowrap px-4 py-3.5 text-ink-muted lg:table-cell">
                      {payment.method}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3.5 text-ink-muted">
                      {payment.paidOnLabel}
                    </td>
                    <td className="px-6 py-3.5 text-right">
                      <Badge variant={statusBadge[payment.status]}>
                        {payment.statusLabel}
                      </Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile */}
          <ul className="divide-y divide-line sm:hidden">
            {payments.map((payment) => (
              <li
                key={payment.id}
                className="flex items-center gap-3 px-5 py-3.5"
              >
                <span
                  aria-hidden="true"
                  className="flex size-9 shrink-0 items-center justify-center rounded-full bg-slate-100 text-xs font-semibold text-ink-muted ring-1 ring-inset ring-line"
                >
                  {getInitials(payment.residentName)}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-ink">
                    {payment.residentName}
                  </p>
                  <p className="mt-0.5 text-xs leading-5 text-ink-subtle">
                    Room {payment.roomNumber} · {payment.method} ·{" "}
                    {payment.paidOnShortLabel}
                  </p>
                </div>
                <div className="shrink-0 text-right">
                  <p className="text-sm font-semibold text-ink tabular-nums">
                    {formatCurrency(payment.amount)}
                  </p>
                  <Badge
                    variant={statusBadge[payment.status]}
                    className="mt-1"
                  >
                    {payment.statusLabel}
                  </Badge>
                </div>
              </li>
            ))}
          </ul>
        </>
      )}
    </Card>
  );
}
