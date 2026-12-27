"use client";

import { Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, useTransition, type ChangeEvent } from "react";

import { Select } from "@/components/ui/Select";
import { buildPaymentsHref } from "@/lib/payments-url";
import type { MonthOption } from "@/types/dashboard";
import type { ObligationsSortKey } from "@/types/payments";
import type { BillingMonth } from "@/types/rent";

export interface PaymentsMonthSelectorProps {
  /** Billing months that can be selected, newest first. */
  months: MonthOption[];
  /** Month currently rendered by the server. */
  selectedMonth: BillingMonth;
  /** Current sort order, preserved so switching months keeps the table order. */
  sort: ObligationsSortKey;
}

/**
 * Billing-month picker for Rent & Payments. Selecting a month updates
 * `?month=YYYY-MM` (resetting obligation search/status/page filters, which
 * apply per month) and the server re-renders the whole page snapshot. The
 * picker shows the optimistic choice and a spinner while navigating.
 */
export function PaymentsMonthSelector({
  months,
  selectedMonth,
  sort,
}: PaymentsMonthSelectorProps) {
  const router = useRouter();
  const [pendingMonth, setPendingMonth] = useState<BillingMonth | null>(null);
  const [isPending, startTransition] = useTransition();

  if (months.length === 0) return null;

  const selectedValue =
    isPending && pendingMonth !== null ? pendingMonth : selectedMonth;
  const pendingLabel =
    isPending && pendingMonth !== null
      ? months.find((option) => option.month === pendingMonth)?.label
      : undefined;

  function handleChange(event: ChangeEvent<HTMLSelectElement>) {
    const nextMonth = event.target.value as BillingMonth;
    if (!months.some((option) => option.month === nextMonth)) return;

    setPendingMonth(nextMonth);
    startTransition(() => {
      router.replace(buildPaymentsHref({ month: nextMonth, sort }), {
        scroll: false,
      });
    });
  }

  return (
    <div className="flex items-end gap-2" aria-busy={isPending}>
      <Select
        label="Billing month"
        name="month"
        value={selectedValue}
        onChange={handleChange}
        containerClassName="w-44 max-w-full"
      >
        {months.map((option) => (
          <option key={option.month} value={option.month}>
            {option.label}
          </option>
        ))}
      </Select>
      <span
        aria-hidden="true"
        className="mb-3 flex size-4 shrink-0 items-center justify-center text-ink-subtle"
      >
        {isPending ? (
          <Loader2 className="size-4 animate-spin motion-reduce:animate-none" />
        ) : null}
      </span>
      <span role="status" aria-live="polite" className="sr-only">
        {isPending && pendingLabel ? `Loading ${pendingLabel}…` : ""}
      </span>
    </div>
  );
}
