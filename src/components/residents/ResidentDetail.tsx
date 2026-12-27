import {
  ArrowLeft,
  ArrowUpRight,
  CalendarDays,
  Home,
  Mail,
  Phone,
  ReceiptText,
  User,
} from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";

import { ResidentAvatar } from "@/components/residents/ResidentAvatar";
import { ResidentDetailsActions } from "@/components/residents/ResidentDetailsActions";
import { ResidentsDemoNotice } from "@/components/residents/ResidentsDemoNotice";
import { ResidentStatusBadge } from "@/components/residents/ResidentStatusBadge";
import { Badge, type BadgeVariant } from "@/components/ui/Badge";
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { formatCurrency, formatPhone } from "@/lib/format";
import { cn } from "@/lib/utils";
import type {
  ResidentPaymentAttempt,
  ResidentRentRecord,
  ResidentDetailSnapshot,
} from "@/types/residents";
import type { PaymentStatus } from "@/types/rent";

export interface ResidentDetailProps {
  snapshot: ResidentDetailSnapshot;
}

const rentStatusBadge: Record<ResidentRentRecord["status"], BadgeVariant> = {
  paid: "success",
  "partially-paid": "info",
  pending: "warning",
  overdue: "danger",
};

const paymentStatusBadge: Record<PaymentStatus, BadgeVariant> = {
  paid: "success",
  pending: "warning",
  failed: "danger",
};

function DetailRow({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  return (
    <div className="px-6 py-3.5">
      <dt className="text-xs font-medium uppercase tracking-[0.06em] text-ink-subtle">
        {label}
      </dt>
      <dd className="mt-1 break-words text-sm leading-6 text-ink">
        {children}
      </dd>
    </div>
  );
}

function SummaryTile({
  label,
  value,
  helper,
  tone = "default",
}: {
  label: string;
  value: string;
  helper: string;
  tone?: "default" | "danger" | "success";
}) {
  return (
    <div
      className={cn(
        "rounded-xl border px-4 py-3",
        tone === "danger"
          ? "border-red-200 bg-red-50/70"
          : tone === "success"
            ? "border-brand-200 bg-brand-50/60"
            : "border-line bg-canvas/60",
      )}
    >
      <p className="text-xs font-medium text-ink-muted">{label}</p>
      <p
        className={cn(
          "mt-1 text-lg font-semibold tracking-tight tabular-nums",
          tone === "danger"
            ? "text-red-700"
            : tone === "success"
              ? "text-brand-700"
              : "text-ink",
        )}
      >
        {value}
      </p>
      <p className="mt-0.5 text-xs leading-5 text-ink-subtle">{helper}</p>
    </div>
  );
}

function AttemptRow({ attempt }: { attempt: ResidentPaymentAttempt }) {
  return (
    <li className="flex flex-wrap items-start justify-between gap-x-3 gap-y-1 text-xs text-ink-muted">
      <div className="min-w-0">
        <p>
          <span className="font-medium text-ink tabular-nums">
            {attempt.amountLabel}
          </span>{" "}
          · {attempt.method} · {attempt.paidOnLabel}
        </p>
        {attempt.transactionRef ? (
          <p className="mt-0.5 break-words text-[0.6875rem] leading-5 text-ink-subtle">
            Ref: {attempt.transactionRef}
          </p>
        ) : null}
        {attempt.notes ? (
          <p className="mt-0.5 break-words text-[0.6875rem] leading-5 text-ink-subtle">
            Note: {attempt.notes}
          </p>
        ) : null}
      </div>
      <Badge variant={paymentStatusBadge[attempt.status]}>
        {attempt.statusLabel}
      </Badge>
    </li>
  );
}

function RentRecordItem({ record }: { record: ResidentRentRecord }) {
  const hasOutstanding = record.outstandingAmount > 0;

  return (
    <li className="px-6 py-5">
      <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-2">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-sm font-semibold text-ink">
              {record.monthLabel}
            </h3>
            <Badge variant={rentStatusBadge[record.status]}>
              {record.statusLabel}
            </Badge>
          </div>
          <p className="mt-1 text-xs leading-5 text-ink-muted">
            Due {record.dueDateLabel}
            {record.statusDetail ? ` · ${record.statusDetail}` : ""}
          </p>
        </div>
        <div className="shrink-0 sm:text-right">
          <p className="text-sm font-semibold text-ink tabular-nums">
            {record.amountDueLabel}
          </p>
          <p
            className={cn(
              "mt-0.5 text-xs tabular-nums",
              hasOutstanding ? "text-red-700" : "text-ink-muted",
            )}
          >
            {hasOutstanding
              ? `${record.outstandingLabel} outstanding`
              : "Paid in full"}
          </p>
        </div>
      </div>

      {!hasOutstanding ? (
        <p className="mt-2 text-xs leading-5 text-ink-muted">
          {record.settledOnLabel
            ? `Settled ${record.settledOnLabel}${record.settledMethod ? ` via ${record.settledMethod}` : ""}.`
            : "Fully settled."}
          {record.settledAmount !== record.amountDue
            ? ` Paid ${formatCurrency(record.settledAmount)} of ${record.amountDueLabel}.`
            : null}
        </p>
      ) : record.settledAmount > 0 ? (
        <p className="mt-2 text-xs leading-5 text-ink-muted">
          Paid {formatCurrency(record.settledAmount)} so far
          {record.settledOnLabel
            ? ` · latest payment ${record.settledOnLabel}${
                record.settledMethod ? ` via ${record.settledMethod}` : ""
              }`
            : ""}
          .
        </p>
      ) : null}

      {record.attempts.length > 0 ? (
        <div className="mt-3 rounded-lg border border-line bg-canvas/60 px-3.5 py-3">
          <p className="text-[0.6875rem] font-semibold uppercase tracking-[0.08em] text-ink-subtle">
            Payment attempts
          </p>
          <ul className="mt-2 space-y-2">
            {record.attempts.map((attempt) => (
              <AttemptRow key={attempt.id} attempt={attempt} />
            ))}
          </ul>
        </div>
      ) : hasOutstanding ? (
        <p className="mt-2 text-xs leading-5 text-ink-subtle">
          No payment attempts have been recorded for this month yet.
        </p>
      ) : null}
    </li>
  );
}

/**
 * Presentational resident profile: identity and occupancy header, contact and
 * rent plan details, and rent/payment history derived strictly from the
 * dataset's existing obligations and payments. Nothing is invented when a
 * resident has no history yet.
 */
export function ResidentDetail({ snapshot }: ResidentDetailProps) {
  const { resident, rentSummary, rentHistory } = snapshot;
  const isActive = resident.status === "active";
  const movedOutOnLabel = resident.movedOutOnLabel;

  return (
    <div className="space-y-6">
      <div>
        <Link
          href="/residents"
          className="inline-flex items-center gap-1.5 rounded text-sm font-medium text-ink-muted transition-colors hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 focus-visible:ring-offset-2"
        >
          <ArrowLeft className="size-4" aria-hidden="true" />
          Back to residents
        </Link>
      </div>

      <Card className="overflow-hidden">
        <div className="p-5 sm:p-6">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
            <div className="flex min-w-0 items-start gap-4">
              <ResidentAvatar
                initials={resident.initials}
                status={resident.status}
                size="lg"
              />
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="break-words text-2xl font-semibold tracking-tight text-ink">
                    {resident.name}
                  </h1>
                  <ResidentStatusBadge
                    status={resident.status}
                    movedOutOnLabel={movedOutOnLabel}
                  />
                </div>
                <p className="mt-1.5 text-sm leading-6 text-ink-muted">
                  Room {resident.roomNumber} · Joined {resident.joinedOnLabel}
                  {!isActive && movedOutOnLabel
                    ? ` · Moved out ${movedOutOnLabel}`
                    : ""}
                </p>
                <p className="mt-1 text-xs leading-5 text-ink-subtle">
                  Resident ID:{" "}
                  <span className="font-medium text-ink-muted">
                    {resident.id}
                  </span>
                </p>
              </div>
            </div>

            <ResidentDetailsActions
              resident={resident}
              asOfDate={snapshot.asOfDate}
              asOfDateLabel={snapshot.asOfDateLabel}
            />
          </div>
        </div>
      </Card>

      <ResidentsDemoNotice />

      <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-5">
        <section
          aria-labelledby="rent-history-heading"
          className="min-w-0 xl:col-span-3"
        >
          <Card className="overflow-hidden">
            <CardHeader className="flex-row items-start justify-between gap-4">
              <div className="min-w-0 space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <CardTitle id="rent-history-heading">Rent history</CardTitle>
                  <Badge variant="outline">
                    As of {snapshot.asOfDateLabel}
                  </Badge>
                </div>
                <CardDescription>
                  Rent charges and payment attempts on record for{" "}
                  {resident.name}, newest billing month first.
                </CardDescription>
              </div>
            </CardHeader>

            {rentHistory.length === 0 ? (
              <EmptyState
                icon={ReceiptText}
                title="No rent history yet"
                description={`No rent has been billed to ${resident.name} yet. Once a rent obligation is recorded, its charge and payment attempts will appear here — nothing is generated or estimated.`}
              />
            ) : (
              <>
                <div className="grid grid-cols-1 gap-3 border-b border-line px-6 py-5 sm:grid-cols-3">
                  <SummaryTile
                    label="Total billed"
                    value={rentSummary.totalBilledLabel}
                    helper={`${rentSummary.obligationCount} ${
                      rentSummary.obligationCount === 1
                        ? "billing month"
                        : "billing months"
                    } on record`}
                  />
                  <SummaryTile
                    label="Total paid"
                    value={rentSummary.totalPaidLabel}
                    helper={`${rentSummary.settledCount} of ${rentSummary.obligationCount} ${
                      rentSummary.obligationCount === 1 ? "month" : "months"
                    } settled`}
                    tone={
                      rentSummary.obligationCount > 0 &&
                      rentSummary.settledCount === rentSummary.obligationCount
                        ? "success"
                        : "default"
                    }
                  />
                  <SummaryTile
                    label="Outstanding rent"
                    value={rentSummary.outstandingTotalLabel}
                    helper={
                      rentSummary.outstandingMonths === 0
                        ? "Nothing outstanding"
                        : `${rentSummary.outstandingMonths} ${
                            rentSummary.outstandingMonths === 1
                              ? "month"
                              : "months"
                          } with a balance`
                    }
                    tone={
                      rentSummary.outstandingTotal > 0 ? "danger" : "success"
                    }
                  />
                </div>

                <ul className="divide-y divide-line">
                  {rentHistory.map((record) => (
                    <RentRecordItem
                      key={record.obligationId}
                      record={record}
                    />
                  ))}
                </ul>

                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line bg-canvas/50 px-6 py-3.5 text-xs leading-5 text-ink-subtle">
                  <p className="min-w-0 flex-1">
                    Outstanding balances count cleared payments only — pending
                    and failed attempts do not reduce what is owed. Record or
                    review payments in Rent &amp; Payments.
                  </p>
                  <Link
                    href="/payments"
                    className="inline-flex shrink-0 items-center gap-1 rounded font-medium text-brand-700 transition-colors hover:text-brand-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 focus-visible:ring-offset-2"
                  >
                    Rent &amp; Payments
                    <ArrowUpRight className="size-3.5" aria-hidden="true" />
                  </Link>
                </div>
              </>
            )}
          </Card>
        </section>

        <div className="min-w-0 space-y-6 xl:col-span-2">
          <Card className="overflow-hidden">
            <CardHeader>
              <CardTitle>Contact details</CardTitle>
              <CardDescription>
                How to reach this resident in an emergency.
              </CardDescription>
            </CardHeader>
            <dl className="divide-y divide-line">
              <DetailRow label="Phone">
                <span className="flex items-center gap-2">
                  <Phone
                    className="size-4 shrink-0 text-ink-subtle"
                    aria-hidden="true"
                  />
                  <a
                    href={`tel:${resident.phone}`}
                    className="rounded underline-offset-4 transition-colors hover:text-brand-700 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600"
                  >
                    {resident.phoneLabel}
                  </a>
                </span>
              </DetailRow>
              <DetailRow label="Email">
                {resident.email ? (
                  <span className="flex items-start gap-2">
                    <Mail
                      className="mt-0.5 size-4 shrink-0 text-ink-subtle"
                      aria-hidden="true"
                    />
                    <a
                      href={`mailto:${resident.email}`}
                      className="break-all rounded underline-offset-4 transition-colors hover:text-brand-700 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600"
                    >
                      {resident.email}
                    </a>
                  </span>
                ) : (
                  <span className="text-ink-subtle">Not provided</span>
                )}
              </DetailRow>
              <DetailRow label="Emergency contact">
                {resident.emergencyContact ? (
                  <span className="flex items-start gap-2">
                    <User
                      className="mt-0.5 size-4 shrink-0 text-ink-subtle"
                      aria-hidden="true"
                    />
                    <span className="min-w-0">
                      <span className="block font-medium">
                        {resident.emergencyContact.name}
                      </span>
                      <a
                        href={`tel:${resident.emergencyContact.phone}`}
                        className="mt-0.5 inline-block rounded text-ink-muted underline-offset-4 transition-colors hover:text-brand-700 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600"
                      >
                        {formatPhone(resident.emergencyContact.phone)}
                      </a>
                    </span>
                  </span>
                ) : (
                  <span className="text-ink-subtle">Not provided</span>
                )}
              </DetailRow>
            </dl>
          </Card>

          <Card className="overflow-hidden">
            <CardHeader>
              <CardTitle>Room &amp; occupancy</CardTitle>
              <CardDescription>
                Where this resident stays and their record history.
              </CardDescription>
            </CardHeader>
            <dl className="divide-y divide-line">
              <DetailRow label="Room">
                <span className="flex items-center gap-2">
                  <Home
                    className="size-4 shrink-0 text-ink-subtle"
                    aria-hidden="true"
                  />
                  Room {resident.roomNumber}
                </span>
              </DetailRow>
              <DetailRow label="Occupancy status">
                <ResidentStatusBadge
                  status={resident.status}
                  movedOutOnLabel={movedOutOnLabel}
                />
              </DetailRow>
              <DetailRow label="Joining date">
                <span className="flex items-center gap-2">
                  <CalendarDays
                    className="size-4 shrink-0 text-ink-subtle"
                    aria-hidden="true"
                  />
                  {resident.joinedOnLabel}
                </span>
              </DetailRow>
              <DetailRow label="Moved out on">
                {movedOutOnLabel ? (
                  movedOutOnLabel
                ) : (
                  <span className="text-ink-subtle">
                    Not moved out — currently active
                  </span>
                )}
              </DetailRow>
              <DetailRow label="Record created">
                {resident.createdAtLabel}
              </DetailRow>
              <DetailRow label="Last updated">
                {resident.updatedAtLabel}
              </DetailRow>
            </dl>
          </Card>

          <Card className="overflow-hidden">
            <CardHeader>
              <CardTitle>Rent plan</CardTitle>
              <CardDescription>
                Agreed monthly rent and deposit for this residency.
              </CardDescription>
            </CardHeader>
            <div className="space-y-4 px-6 py-5">
              <div className="rounded-xl border border-line bg-canvas/60 px-4 py-3.5">
                <p className="text-xs font-medium text-ink-muted">
                  Monthly rent
                </p>
                <p className="mt-1 text-2xl font-semibold tracking-tight text-ink tabular-nums">
                  {resident.monthlyRentLabel}
                </p>
                <p className="mt-1.5 text-xs leading-5 text-ink-subtle">
                  {isActive
                    ? "Included in the total monthly rent for active residents."
                    : "Not included in total monthly rent because this resident is inactive."}
                </p>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
                <span className="text-ink-muted">Security deposit</span>
                <span className="font-medium text-ink tabular-nums">
                  {resident.securityDepositLabel}
                </span>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
