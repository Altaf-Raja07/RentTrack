"use client";

import { CalendarPlus, IndianRupee } from "lucide-react";
import { useState } from "react";

import { GenerateRentDialog } from "@/components/payments/GenerateRentDialog";
import { MonthlyCollectionSummary } from "@/components/payments/MonthlyCollectionSummary";
import { ObligationsList } from "@/components/payments/ObligationsList";
import { ObligationsToolbar } from "@/components/payments/ObligationsToolbar";
import { OutstandingRentCard } from "@/components/payments/OutstandingRentCard";
import { PaymentActivityCard } from "@/components/payments/PaymentActivityCard";
import { PaymentHistory } from "@/components/payments/PaymentHistory";
import { PaymentsDemoNotice } from "@/components/payments/PaymentsDemoNotice";
import { PaymentsMonthSelector } from "@/components/payments/PaymentsMonthSelector";
import { PaymentsSummaryCards } from "@/components/payments/PaymentsSummaryCards";
import { RecordPaymentDialog } from "@/components/payments/RecordPaymentDialog";
import { Button } from "@/components/ui/Button";
import { PageHeader } from "@/components/ui/PageHeader";
import { useToast } from "@/components/ui/Toast";
import type {
  PaymentMutationSuccess,
  PaymentsOverviewSnapshot,
  RentGenerationSuccess,
} from "@/types/payments";

export interface PaymentsViewProps {
  snapshot: PaymentsOverviewSnapshot;
}

/**
 * Interactive shell for the Rent & Payments page: header with billing-month
 * picker and primary actions, summary cards, monthly collection / payment
 * activity / outstanding rent panels, the rent obligations table with
 * URL-driven search/filter/sort/pagination, payment history, and the
 * Generate Rent / Record Payment dialogs. All figures come from the server
 * snapshot; mutations go through server actions and refresh it via
 * `revalidatePath`.
 */
export function PaymentsView({ snapshot }: PaymentsViewProps) {
  const { showToast } = useToast();

  const [isGenerateOpen, setIsGenerateOpen] = useState(false);
  const [paymentTarget, setPaymentTarget] = useState<{
    obligationId: string | null;
  } | null>(null);

  const hasOutstandingTargets = snapshot.paymentTargets.length > 0;

  function handleGenerateSuccess(result: RentGenerationSuccess) {
    setIsGenerateOpen(false);
    showToast({
      title: "Rent obligations generated",
      description: `${result.createdCount} ${
        result.createdCount === 1 ? "obligation" : "obligations"
      } created for ${result.monthLabel} · ${result.totalAmountLabel} billed.`,
    });
  }

  function handlePaymentSuccess(result: PaymentMutationSuccess) {
    setPaymentTarget(null);

    if (result.status === "paid") {
      showToast({
        title: "Payment recorded",
        description: `${result.amountLabel} received from ${result.residentName} for ${result.billingMonthLabel}. Outstanding balance is now ${result.outstandingAfterLabel}.${
          result.outstandingAfter === 0 ? " This obligation is fully paid." : ""
        }`,
      });
      return;
    }

    showToast({
      title:
        result.status === "pending"
          ? "Pending payment attempt saved"
          : "Failed payment attempt saved",
      description: `${result.amountLabel} ${result.method} attempt for ${result.residentName} (${result.billingMonthLabel}) was saved as ${result.statusLabel}. It does not reduce the outstanding balance — ${result.outstandingAfterLabel} is still due.`,
      tone: "info",
    });
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Rent & Payments"
        description="Track rent collection, outstanding balances and payment activity."
        actions={
          <div className="flex flex-wrap items-end gap-2">
            <PaymentsMonthSelector
              months={snapshot.availableMonths}
              selectedMonth={snapshot.selectedMonth}
              sort={snapshot.obligationFilters.sort}
            />
            <Button
              variant="secondary"
              onClick={() => setIsGenerateOpen(true)}
            >
              <CalendarPlus className="size-4" aria-hidden="true" />
              Generate rent
            </Button>
            <Button
              onClick={() => setPaymentTarget({ obligationId: null })}
              disabled={!hasOutstandingTargets}
              title={
                hasOutstandingTargets
                  ? undefined
                  : "Every rent obligation is fully paid"
              }
            >
              <IndianRupee className="size-4" aria-hidden="true" />
              Record payment
            </Button>
          </div>
        }
      />

      <PaymentsDemoNotice />

      <PaymentsSummaryCards
        summary={snapshot.summary}
        monthLabel={snapshot.selectedMonthLabel}
        asOfDateLabel={snapshot.asOfDateLabel}
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <MonthlyCollectionSummary
          summary={snapshot.summary}
          monthLabel={snapshot.selectedMonthLabel}
          asOfDateLabel={snapshot.asOfDateLabel}
        />
        <PaymentActivityCard
          activity={snapshot.paymentActivity}
          monthLabel={snapshot.selectedMonthLabel}
        />
        <OutstandingRentCard
          summary={snapshot.summary}
          monthLabel={snapshot.selectedMonthLabel}
          asOfDateLabel={snapshot.asOfDateLabel}
        />
      </div>

      <section
        aria-labelledby="rent-obligations-heading"
        className="space-y-4"
      >
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div className="min-w-0">
            <h2
              id="rent-obligations-heading"
              className="text-lg font-semibold tracking-tight text-ink"
            >
              Rent obligations
            </h2>
            <p className="mt-0.5 text-sm leading-6 text-ink-muted">
              Bills, amounts collected and outstanding balances for{" "}
              {snapshot.selectedMonthLabel}.
            </p>
          </div>
          <p className="text-xs text-ink-subtle">
            Balances as of {snapshot.asOfDateLabel}
          </p>
        </div>

        <ObligationsToolbar
          selectedMonth={snapshot.selectedMonth}
          filters={snapshot.obligationFilters}
          matchingCount={snapshot.obligationPagination.totalItems}
          monthCount={snapshot.summary.obligationCount}
        />

        <ObligationsList
          snapshot={snapshot}
          onRecordPayment={(row) =>
            setPaymentTarget({ obligationId: row.id })
          }
          onGenerateRent={() => setIsGenerateOpen(true)}
        />
      </section>

      <PaymentHistory snapshot={snapshot} />

      {isGenerateOpen ? (
        <GenerateRentDialog
          generationMonths={snapshot.generationMonths}
          onClose={() => setIsGenerateOpen(false)}
          onSuccess={handleGenerateSuccess}
        />
      ) : null}

      {paymentTarget ? (
        <RecordPaymentDialog
          targets={snapshot.paymentTargets}
          asOfDate={snapshot.asOfDate}
          asOfDateLabel={snapshot.asOfDateLabel}
          initialObligationId={paymentTarget.obligationId}
          onClose={() => setPaymentTarget(null)}
          onSuccess={handlePaymentSuccess}
        />
      ) : null}
    </div>
  );
}
