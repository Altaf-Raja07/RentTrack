import { ReceiptText } from "lucide-react";
import Link from "next/link";

import { ResidentAvatar } from "@/components/residents/ResidentAvatar";
import { Badge } from "@/components/ui/Badge";
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { paymentStatusBadge } from "@/components/payments/status";
import { cn } from "@/lib/utils";
import type { PaymentsOverviewSnapshot } from "@/types/payments";

export interface PaymentHistoryProps {
  snapshot: Pick<
    PaymentsOverviewSnapshot,
    | "paymentHistory"
    | "paymentActivity"
    | "selectedMonthLabel"
    | "asOfDateLabel"
  >;
}

/**
 * All payments and payment attempts applied to the selected month's
 * obligations, newest first. Paid, pending and failed statuses are shown
 * explicitly because only paid receipts count as collected.
 */
export function PaymentHistory({ snapshot }: PaymentHistoryProps) {
  const { paymentHistory, paymentActivity, selectedMonthLabel } = snapshot;
  const referenceFallback = "—";

  return (
    <Card className="overflow-hidden">
      <CardHeader className="flex-row flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <CardTitle>Payment history</CardTitle>
          <CardDescription>
            Payments and attempts applied to {selectedMonthLabel} rent
            obligations, newest first.
          </CardDescription>
        </div>
        {paymentActivity.totalAttempts > 0 ? (
          <Badge variant="outline" className="shrink-0 tabular-nums">
            {paymentActivity.totalAttempts}{" "}
            {paymentActivity.totalAttempts === 1 ? "record" : "records"}
          </Badge>
        ) : null}
      </CardHeader>

      {paymentHistory.length === 0 ? (
        <EmptyState
          icon={ReceiptText}
          title="No payment activity yet"
          description={`No payments or payment attempts have been recorded for ${selectedMonthLabel} obligations. Recorded payments will appear here with their method, date and reference.`}
        />
      ) : (
        <>
          {/* Desktop table (xl and up) */}
          <div className="hidden xl:block">
            <table className="w-full text-left text-sm">
              <caption className="sr-only">
                Payment history for {selectedMonthLabel}. Only payments marked
                Paid count toward rent collected; pending and failed attempts
                are listed for reference.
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
                    className="px-4 py-3 text-[0.6875rem] font-semibold uppercase tracking-[0.08em] text-ink-subtle"
                  >
                    Payment Method
                  </th>
                  <th
                    scope="col"
                    className="px-4 py-3 text-[0.6875rem] font-semibold uppercase tracking-[0.08em] text-ink-subtle"
                  >
                    Date
                  </th>
                  <th
                    scope="col"
                    className="px-4 py-3 text-[0.6875rem] font-semibold uppercase tracking-[0.08em] text-ink-subtle"
                  >
                    Transaction Reference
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
                {paymentHistory.map((payment) => (
                  <tr
                    key={payment.id}
                    className="align-top transition-colors hover:bg-slate-50/70"
                  >
                    <th scope="row" className="px-6 py-3.5 font-normal">
                      <div className="flex items-start gap-3">
                        <ResidentAvatar initials={payment.residentInitials} />
                        <div className="min-w-0">
                          <Link
                            href={`/residents/${payment.residentId}`}
                            className="block max-w-44 truncate rounded font-medium text-ink underline-offset-4 transition-colors hover:text-brand-700 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600"
                          >
                            {payment.residentName}
                          </Link>
                          <p className="mt-0.5 text-xs text-ink-subtle">
                            Room {payment.roomNumber} ·{" "}
                            {payment.billingMonthLabel}
                          </p>
                          {payment.notes ? (
                            <p className="mt-1 max-w-56 break-words text-xs leading-5 text-ink-subtle">
                              {payment.notes}
                            </p>
                          ) : null}
                        </div>
                      </div>
                    </th>
                    <td
                      className={cn(
                        "whitespace-nowrap px-4 py-3.5 font-medium tabular-nums",
                        payment.status === "paid"
                          ? "text-ink"
                          : "text-ink-muted",
                      )}
                    >
                      {payment.amountLabel}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3.5 text-ink-muted">
                      {payment.method}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3.5 text-ink-muted">
                      {payment.paidOnLabel}
                    </td>
                    <td className="px-4 py-3.5">
                      <span className="block max-w-48 break-words text-ink-muted">
                        {payment.transactionRef ?? referenceFallback}
                      </span>
                    </td>
                    <td className="px-6 py-3.5 text-right">
                      <Badge variant={paymentStatusBadge[payment.status]}>
                        {payment.statusLabel}
                      </Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Tablet and mobile cards (below xl) */}
          <ul className="divide-y divide-line xl:hidden">
            {paymentHistory.map((payment) => (
              <li key={payment.id} className="p-4 sm:p-5">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex min-w-0 items-start gap-3">
                    <ResidentAvatar initials={payment.residentInitials} />
                    <div className="min-w-0">
                      <Link
                        href={`/residents/${payment.residentId}`}
                        className="block truncate rounded font-medium text-ink underline-offset-4 transition-colors hover:text-brand-700 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600"
                      >
                        {payment.residentName}
                      </Link>
                      <p className="mt-0.5 text-xs text-ink-subtle">
                        Room {payment.roomNumber} · {payment.billingMonthLabel}
                      </p>
                    </div>
                  </div>
                  <div className="flex shrink-0 flex-col items-end gap-1.5">
                    <span className="text-sm font-semibold text-ink tabular-nums">
                      {payment.amountLabel}
                    </span>
                    <Badge variant={paymentStatusBadge[payment.status]}>
                      {payment.statusLabel}
                    </Badge>
                  </div>
                </div>

                <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2.5 text-sm sm:grid-cols-3">
                  <div>
                    <dt className="text-xs text-ink-subtle">
                      Payment Method
                    </dt>
                    <dd className="mt-0.5 text-ink-muted">{payment.method}</dd>
                  </div>
                  <div>
                    <dt className="text-xs text-ink-subtle">Date</dt>
                    <dd className="mt-0.5 text-ink-muted">
                      {payment.paidOnLabel}
                    </dd>
                  </div>
                  <div className="col-span-2 sm:col-span-1">
                    <dt className="text-xs text-ink-subtle">
                      Transaction Reference
                    </dt>
                    <dd className="mt-0.5 break-words text-ink-muted">
                      {payment.transactionRef ?? referenceFallback}
                    </dd>
                  </div>
                  {payment.notes ? (
                    <div className="col-span-2 sm:col-span-3">
                      <dt className="text-xs text-ink-subtle">Notes</dt>
                      <dd className="mt-0.5 break-words text-ink-muted">
                        {payment.notes}
                      </dd>
                    </div>
                  ) : null}
                </dl>
              </li>
            ))}
          </ul>
        </>
      )}
    </Card>
  );
}
