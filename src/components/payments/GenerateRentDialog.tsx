"use client";

import { CircleAlert, Loader2, RefreshCw, X } from "lucide-react";
import {
  useEffect,
  useId,
  useRef,
  useState,
  useTransition,
} from "react";

import {
  generateRentAction,
  previewRentGenerationAction,
} from "@/app/(app)/payments/actions";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { Select } from "@/components/ui/Select";
import { cn } from "@/lib/utils";
import type {
  GenerationMonthOption,
  RentGenerationPreview,
  RentGenerationSuccess,
} from "@/types/payments";

export interface GenerateRentDialogProps {
  /** Months the generator accepts, newest first. */
  generationMonths: GenerationMonthOption[];
  /** Month to preselect; defaults to the newest option. */
  initialMonth?: string | null;
  onClose: () => void;
  onSuccess: (result: RentGenerationSuccess) => void;
}

function skippedReasons(preview: {
  skipped: { alreadyBilled: number; inactive: number; notYetJoined: number };
  monthLabel: string;
}): string[] {
  const reasons: string[] = [];
  const { alreadyBilled, inactive, notYetJoined } = preview.skipped;
  if (alreadyBilled > 0) {
    reasons.push(
      `${alreadyBilled} ${alreadyBilled === 1 ? "resident already has" : "residents already have"} a bill for ${preview.monthLabel} — existing ${alreadyBilled === 1 ? "obligation" : "obligations"} kept untouched.`,
    );
  }
  if (inactive > 0) {
    reasons.push(
      `${inactive} inactive ${inactive === 1 ? "resident" : "residents"} skipped — inactive residents are never billed.`,
    );
  }
  if (notYetJoined > 0) {
    reasons.push(
      `${notYetJoined} ${notYetJoined === 1 ? "resident had" : "residents had"} not joined by ${preview.monthLabel} — skipped.`,
    );
  }
  return reasons;
}

/**
 * Rent generation dialog. Opening it (or changing the month) asks the server
 * for a read-only preview of exactly which obligations would be created.
 * Nothing is written until the owner confirms; confirmation re-runs every
 * rule on the server and never overwrites existing bills.
 */
export function GenerateRentDialog({
  generationMonths,
  initialMonth,
  onClose,
  onSuccess,
}: GenerateRentDialogProps) {
  const titleId = useId();
  const descriptionId = useId();

  const defaultMonth =
    initialMonth &&
    generationMonths.some((option) => option.month === initialMonth)
      ? initialMonth
      : (generationMonths[0]?.month ?? "");

  const [month, setMonth] = useState(defaultMonth);
  const [preview, setPreview] = useState<RentGenerationPreview | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [reloadNonce, setReloadNonce] = useState(0);
  const [isPending, startTransition] = useTransition();
  const submitErrorRef = useRef<HTMLDivElement>(null);
  const submitLockRef = useRef(false);

  useEffect(() => {
    if (!month) {
      return;
    }
    let cancelled = false;

    // Defer state updates out of the synchronous effect body.
    const load = async () => {
      setIsLoading(true);
      setLoadError(null);
      setSubmitError(null);
      setPreview(null);
      try {
        const result = await previewRentGenerationAction(month);
        if (cancelled) return;
        if (result.ok) {
          setPreview(result.preview);
        } else {
          setLoadError(result.message);
        }
      } catch {
        if (!cancelled) {
          setLoadError(
            "We couldn't prepare the rent preview right now. Please try again.",
          );
        }
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    };

    void load();
    return () => {
      cancelled = true;
    };
  }, [month, reloadNonce]);

  const selectedMonthLabel =
    generationMonths.find((option) => option.month === month)?.label ?? month;
  const itemCount = preview?.items.length ?? 0;
  const skipped = preview ? skippedReasons(preview) : [];

  function handleClose() {
    if (isPending) return;
    onClose();
  }

  function handleConfirm() {
    if (
      isPending ||
      submitLockRef.current ||
      isLoading ||
      !preview ||
      preview.items.length === 0
    ) {
      return;
    }
    setSubmitError(null);
    // Synchronous guard against double-click before React disables the button.
    submitLockRef.current = true;

    startTransition(async () => {
      try {
        const result = await generateRentAction(month);
        if (result.ok) {
          onSuccess(result);
          return;
        }
        setSubmitError(result.message);
        requestAnimationFrame(() => submitErrorRef.current?.focus());
      } catch {
        setSubmitError(
          "Something went wrong while generating rent obligations. Please try again.",
        );
      } finally {
        submitLockRef.current = false;
      }
    });
  }

  return (
    <Modal
      labelledBy={titleId}
      describedBy={descriptionId}
      onClose={handleClose}
      dismissible={!isPending}
      className="sm:max-w-2xl"
    >
      <div className="flex items-start justify-between gap-4 border-b border-line px-5 py-4 sm:px-6">
        <div className="min-w-0">
          <h2
            id={titleId}
            className="text-base font-semibold tracking-tight text-ink"
          >
            Generate monthly rent
          </h2>
          <p
            id={descriptionId}
            className="mt-1 text-sm leading-5 text-ink-muted"
          >
            Review the obligations that will be created for active residents.
            Nothing is saved until you confirm.
          </p>
        </div>
        <button
          type="button"
          onClick={handleClose}
          disabled={isPending}
          aria-label="Close dialog"
          className="-mr-1 inline-flex size-9 shrink-0 items-center justify-center rounded-lg text-ink-muted transition-colors hover:bg-slate-100 hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 disabled:pointer-events-none disabled:opacity-50"
        >
          <X className="size-5" aria-hidden="true" />
        </button>
      </div>

      <div className="min-h-0 flex-1 space-y-5 overflow-y-auto px-5 py-5 sm:px-6">
        <Select
          label="Billing month"
          name="month"
          value={month}
          onChange={(event) => setMonth(event.target.value)}
          disabled={isPending || generationMonths.length === 0}
          hint="Bills are due on the 5th of the month. Residents who joined after the 5th get their joining date as the due date."
        >
          {generationMonths.map((option) => (
            <option key={option.month} value={option.month}>
              {option.label}
              {option.isUpcoming
                ? " (upcoming)"
                : option.isCurrent
                  ? " (current)"
                  : ""}
            </option>
          ))}
        </Select>

        {submitError ? (
          <div
            ref={submitErrorRef}
            role="alert"
            tabIndex={-1}
            className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-3.5 py-3 text-sm leading-5 text-red-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-red-600/40"
          >
            <CircleAlert
              className="mt-0.5 size-4 shrink-0"
              aria-hidden="true"
            />
            <p className="min-w-0 flex-1">{submitError}</p>
          </div>
        ) : null}

        {isLoading ? (
          <div
            role="status"
            aria-live="polite"
            aria-busy="true"
            className="flex items-center gap-2.5 rounded-xl border border-line bg-canvas/60 px-4 py-6 text-sm text-ink-muted"
          >
            <Loader2
              className="size-4 shrink-0 animate-spin motion-reduce:animate-none"
              aria-hidden="true"
            />
            Preparing preview for {selectedMonthLabel}…
          </div>
        ) : loadError ? (
          <div
            role="alert"
            className="flex flex-col items-start gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-4 text-sm leading-5 text-red-800 sm:flex-row sm:items-center sm:justify-between"
          >
            <p className="min-w-0">{loadError}</p>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => setReloadNonce((value) => value + 1)}
              disabled={isPending}
            >
              <RefreshCw className="size-3.5" aria-hidden="true" />
              Retry
            </Button>
          </div>
        ) : preview ? (
          <div className="space-y-4">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="rounded-xl border border-line bg-canvas/60 px-4 py-3">
                <p className="text-xs font-medium text-ink-muted">
                  Obligations to create
                </p>
                <p className="mt-1 text-lg font-semibold tracking-tight text-ink tabular-nums">
                  {preview.items.length}
                </p>
              </div>
              <div className="rounded-xl border border-line bg-canvas/60 px-4 py-3">
                <p className="text-xs font-medium text-ink-muted">
                  Total to bill
                </p>
                <p className="mt-1 text-lg font-semibold tracking-tight text-ink tabular-nums">
                  {preview.totalAmountLabel}
                </p>
              </div>
            </div>

            {skipped.length > 0 ? (
              <ul className="space-y-1.5 rounded-xl border border-line bg-canvas/40 px-3.5 py-3 text-xs leading-5 text-ink-muted">
                {skipped.map((reason) => (
                  <li key={reason} className="flex items-start gap-2">
                    <span
                      aria-hidden="true"
                      className="mt-[0.4375rem] size-1 shrink-0 rounded-full bg-ink-subtle"
                    />
                    <span className="min-w-0">{reason}</span>
                  </li>
                ))}
              </ul>
            ) : null}

            {preview.items.length === 0 ? (
              <div className="rounded-xl border border-line bg-canvas/60 px-4 py-5 text-center">
                <p className="text-sm font-medium text-ink">
                  Nothing to generate for {preview.monthLabel}
                </p>
                <p className="mx-auto mt-1 max-w-md text-xs leading-5 text-ink-subtle">
                  There are no active, unbilled residents for this month.
                  Existing obligations are never regenerated or overwritten.
                </p>
              </div>
            ) : (
              <div>
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs font-semibold uppercase tracking-[0.08em] text-ink-subtle">
                    Obligations to create
                  </p>
                  <p className="text-xs text-ink-subtle tabular-nums">
                    {preview.items.length}{" "}
                    {preview.items.length === 1 ? "resident" : "residents"}
                  </p>
                </div>
                <ul className="mt-2 max-h-64 divide-y divide-line overflow-y-auto rounded-xl border border-line">
                  {preview.items.map((item) => (
                    <li
                      key={item.residentId}
                      className="flex items-start justify-between gap-3 px-3.5 py-3"
                    >
                      <div className="flex min-w-0 items-center gap-2.5">
                        <span
                          aria-hidden="true"
                          className="flex size-8 shrink-0 items-center justify-center rounded-full bg-brand-50 text-[0.6875rem] font-semibold text-brand-700 ring-1 ring-inset ring-brand-600/15"
                        >
                          {item.initials}
                        </span>
                        <div className="min-w-0">
                          <p className="truncate text-sm font-medium text-ink">
                            {item.residentName}
                          </p>
                          <p className="mt-0.5 text-xs leading-5 text-ink-subtle">
                            Room {item.roomNumber} · Joined{" "}
                            {item.joinedOnLabel}
                            {item.joinedDuringMonth ? " (this month)" : ""}
                          </p>
                          {item.dueDateAdjustedToJoining ? (
                            <p className="text-[0.6875rem] leading-5 text-ink-subtle">
                              Due date set to joining date
                            </p>
                          ) : null}
                        </div>
                      </div>
                      <div className="shrink-0 text-right">
                        <p className="text-sm font-semibold text-ink tabular-nums">
                          {item.monthlyRentLabel}
                        </p>
                        <p className="mt-0.5 text-xs text-ink-subtle">
                          Due {item.dueDateLabel}
                        </p>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <p className="text-xs leading-5 text-ink-subtle">
              Only active residents who joined on or before the end of the
              month are billed, each using their current monthly rent. Existing
              obligations are preserved even if resident details have changed
              since they were created.
            </p>
          </div>
        ) : null}
      </div>

      <div
        className={cn(
          "flex flex-col-reverse gap-2 border-t border-line bg-canvas/60 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6",
        )}
      >
        <p className="text-xs text-ink-subtle">
          {preview && preview.items.length > 0
            ? `${preview.items.length} ${preview.items.length === 1 ? "obligation" : "obligations"} · ${preview.totalAmountLabel}`
            : "No changes will be saved yet"}
        </p>
        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Button variant="secondary" onClick={handleClose} disabled={isPending}>
            Cancel
          </Button>
          <Button
            onClick={handleConfirm}
            disabled={
              isPending ||
              isLoading ||
              !preview ||
              preview.items.length === 0
            }
          >
            {isPending ? (
              <Loader2
                className="size-4 animate-spin motion-reduce:animate-none"
                aria-hidden="true"
              />
            ) : null}
            {isPending
              ? "Generating…"
              : itemCount > 0
                ? `Generate ${itemCount} ${itemCount === 1 ? "obligation" : "obligations"}`
                : "Generate obligations"}
          </Button>
        </div>
      </div>
    </Modal>
  );
}
