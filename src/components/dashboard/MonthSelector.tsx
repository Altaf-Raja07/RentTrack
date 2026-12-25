"use client";

import { Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, useTransition, type ChangeEvent } from "react";

import { Select } from "@/components/ui/Select";
import type { MonthOption } from "@/types/dashboard";
import type { BillingMonth } from "@/types/rent";

export interface MonthSelectorProps {
  /** Billing months that can be selected, newest first. */
  months: MonthOption[];
  /** Month currently rendered by the server. */
  selectedMonth: BillingMonth;
}

/**
 * Reporting-month picker. Selecting a month updates the URL (`?month=YYYY-MM`)
 * so the server re-renders every month-dependent dashboard section. While the
 * navigation is in flight the picker shows the optimistic choice and a spinner.
 */
export function MonthSelector({ months, selectedMonth }: MonthSelectorProps) {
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
      const params = new URLSearchParams({ month: nextMonth });
      router.replace(`/dashboard?${params.toString()}`, { scroll: false });
    });
  }

  return (
    <div className="flex items-end gap-2" aria-busy={isPending}>
      <Select
        label="Reporting month"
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
