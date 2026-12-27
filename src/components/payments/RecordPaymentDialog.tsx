"use client";

import { CircleAlert, Info, Loader2, X } from "lucide-react";
import {
  useEffect,
  useId,
  useRef,
  useState,
  useTransition,
  type FormEvent,
} from "react";

import { recordPaymentAction } from "@/app/(app)/payments/actions";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Modal } from "@/components/ui/Modal";
import { Select } from "@/components/ui/Select";
import { cn } from "@/lib/utils";
import {
  PAYMENT_METHODS,
  PAYMENT_METHOD_LABELS,
} from "@/lib/payment-constants";
import {
  getFirstPaymentErrorField,
  PAYMENT_NOTES_MAX_LENGTH,
  PAYMENT_REFERENCE_MAX_LENGTH,
  validatePaymentFormValues,
} from "@/lib/payment-validation";
import { obligationStatusBadge } from "@/components/payments/status";
import type {
  PaymentField,
  PaymentFieldErrors,
  PaymentFormValues,
  PaymentMutationSuccess,
  PaymentTargetObligation,
  PaymentTargetResident,
} from "@/types/payments";
import type { IsoDate, PaymentStatus } from "@/types/rent";

export interface RecordPaymentDialogProps {
  /** Residents with at least one outstanding obligation. */
  targets: PaymentTargetResident[];
  /** Dataset reference date; future payment dates are rejected. */
  asOfDate: IsoDate;
  asOfDateLabel: string;
  /** Preselected obligation when opened from a table row. */
  initialObligationId?: string | null;
  onClose: () => void;
  onSuccess: (result: PaymentMutationSuccess) => void;
}

const STATUS_OPTIONS: readonly { value: PaymentStatus; label: string }[] = [
  { value: "paid", label: "Paid — money received and verified" },
  { value: "pending", label: "Pending — initiated, awaiting settlement" },
  { value: "failed", label: "Failed — did not go through" },
];

function findInitialSelection(
  targets: PaymentTargetResident[],
  initialObligationId?: string | null,
): { residentId: string; obligationId: string } {
  if (initialObligationId) {
    for (const target of targets) {
      const obligation = target.obligations.find(
        (item) => item.obligationId === initialObligationId,
      );
      if (obligation) {
        return {
          residentId: target.residentId,
          obligationId: obligation.obligationId,
        };
      }
    }
  }
  const firstResident = targets[0];
  return {
    residentId: firstResident?.residentId ?? "",
    obligationId: firstResident?.obligations[0]?.obligationId ?? "",
  };
}

/**
 * Record Payment dialog. Supports residents with multiple obligations,
 * partial payments and multiple payments per obligation. The same pure
 * validation runs here for instant inline feedback and again in the server
 * action, which also checks the live outstanding balance. While a submission
 * is in flight the form is locked so it cannot be submitted twice.
 */
export function RecordPaymentDialog({
  targets,
  asOfDate,
  asOfDateLabel,
  initialObligationId,
  onClose,
  onSuccess,
}: RecordPaymentDialogProps) {
  const titleId = useId();
  const descriptionId = useId();
  const statusHelpId = useId();
  const notesId = useId();
  const notesHintId = useId();

  const [initialSelection] = useState(() =>
    findInitialSelection(targets, initialObligationId),
  );
  const [residentId, setResidentId] = useState(initialSelection.residentId);
  const [values, setValues] = useState<PaymentFormValues>(() => ({
    obligationId: initialSelection.obligationId,
    amount: "",
    method: "UPI",
    paidOn: asOfDate,
    status: "paid",
    transactionRef: "",
    notes: "",
  }));
  const [fieldErrors, setFieldErrors] = useState<PaymentFieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [hasSubmitted, setHasSubmitted] = useState(false);
  const [isPending, startTransition] = useTransition();

  const formRef = useRef<HTMLFormElement>(null);
  const amountInputRef = useRef<HTMLInputElement>(null);
  const formErrorRef = useRef<HTMLDivElement>(null);
  const submitLockRef = useRef(false);

  useEffect(() => {
    if (formError) formErrorRef.current?.focus();
  }, [formError]);

  const selectedResident =
    targets.find((target) => target.residentId === residentId) ?? null;
  const selectedObligation =
    selectedResident?.obligations.find(
      (obligation) => obligation.obligationId === values.obligationId,
    ) ?? null;
  const errorCount = Object.keys(fieldErrors).length;

  function validationOptionsFor(
    resident: PaymentTargetResident | null,
    obligation: PaymentTargetObligation | null,
  ) {
    return {
      asOfDate,
      minPaymentDate: resident?.joinedOn ?? asOfDate,
      outstandingAmount: obligation?.outstanding ?? 0,
    };
  }

  function validateFor(
    nextValues: PaymentFormValues,
    resident: PaymentTargetResident | null = selectedResident,
    obligation: PaymentTargetObligation | null = selectedObligation,
  ) {
    return validatePaymentFormValues(
      nextValues,
      validationOptionsFor(resident, obligation),
    );
  }

  function focusField(field: PaymentField) {
    formRef.current
      ?.querySelector<HTMLElement>(`[name="${field}"]`)
      ?.focus();
  }

  function syncErrorsIfLive(
    nextValues: PaymentFormValues,
    resident: PaymentTargetResident | null,
    obligation: PaymentTargetObligation | null,
  ) {
    if (!hasSubmitted && errorCount === 0) return;
    const validation = validateFor(nextValues, resident, obligation);
    setFieldErrors(validation.ok ? {} : validation.fieldErrors);
  }

  function handleChange(field: PaymentField, value: string) {
    const nextValues = { ...values, [field]: value };
    setValues(nextValues);
    if (formError) setFormError(null);
    syncErrorsIfLive(nextValues, selectedResident, selectedObligation);
  }

  function handleBlur(field: PaymentField) {
    if (hasSubmitted || !values[field].trim()) return;
    const validation = validateFor(values);
    setFieldErrors((previous) => {
      const next = { ...previous };
      const message = validation.ok
        ? undefined
        : validation.fieldErrors[field];
      if (message) {
        next[field] = message;
      } else {
        delete next[field];
      }
      return next;
    });
  }

  function handleResidentChange(nextResidentId: string) {
    const nextResident =
      targets.find((target) => target.residentId === nextResidentId) ?? null;
    const nextObligation = nextResident?.obligations[0] ?? null;
    const nextValues = {
      ...values,
      obligationId: nextObligation?.obligationId ?? "",
    };
    setResidentId(nextResidentId);
    setValues(nextValues);
    if (formError) setFormError(null);
    syncErrorsIfLive(nextValues, nextResident, nextObligation);
  }

  function handleObligationChange(nextObligationId: string) {
    const nextObligation =
      selectedResident?.obligations.find(
        (obligation) => obligation.obligationId === nextObligationId,
      ) ?? null;
    const nextValues = { ...values, obligationId: nextObligationId };
    setValues(nextValues);
    if (formError) setFormError(null);
    syncErrorsIfLive(nextValues, selectedResident, nextObligation);
  }

  function handleClose() {
    if (isPending) return;
    onClose();
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isPending || submitLockRef.current) return;

    setFormError(null);
    setHasSubmitted(true);

    if (!selectedObligation) {
      setFormError(
        "This rent obligation no longer has an outstanding balance. Close this dialog and refresh the page.",
      );
      return;
    }

    const validation = validateFor(values);
    if (!validation.ok) {
      setFieldErrors(validation.fieldErrors);
      const firstField = getFirstPaymentErrorField(validation.fieldErrors);
      if (firstField) focusField(firstField);
      return;
    }

    setFieldErrors({});
    // Synchronous guard so a rapid double-click can never start two submits
    // before React re-renders the disabled state.
    submitLockRef.current = true;
    startTransition(async () => {
      try {
        const result = await recordPaymentAction(values);
        if (result.ok) {
          onSuccess(result);
          return;
        }

        const serverFieldErrors = result.fieldErrors ?? {};
        if (Object.keys(serverFieldErrors).length > 0) {
          setFieldErrors(serverFieldErrors);
          const firstField = getFirstPaymentErrorField(serverFieldErrors);
          if (firstField) focusField(firstField);
          return;
        }

        setFormError(result.message);
      } catch {
        setFormError(
          "Something went wrong while recording this payment. Please try again.",
        );
      } finally {
        submitLockRef.current = false;
      }
    });
  }

  const notesError = fieldErrors.notes;

  return (
    <Modal
      labelledBy={titleId}
      describedBy={descriptionId}
      onClose={handleClose}
      initialFocusRef={amountInputRef}
      dismissible={!isPending}
      className="sm:max-w-xl"
    >
      <div className="flex items-start justify-between gap-4 border-b border-line px-5 py-4 sm:px-6">
        <div className="min-w-0">
          <h2
            id={titleId}
            className="text-base font-semibold tracking-tight text-ink"
          >
            Record payment
          </h2>
          <p
            id={descriptionId}
            className="mt-1 text-sm leading-5 text-ink-muted"
          >
            Record a full or partial payment against an outstanding rent
            obligation. Only paid, verified receipts reduce the balance.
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

      <form
        ref={formRef}
        onSubmit={handleSubmit}
        noValidate
        className="flex min-h-0 flex-1 flex-col"
      >
        <div className="min-h-0 flex-1 space-y-6 overflow-y-auto px-5 py-5 sm:px-6">
          {formError ? (
            <div
              ref={formErrorRef}
              role="alert"
              tabIndex={-1}
              className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-3.5 py-3 text-sm leading-5 text-red-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-red-600/40"
            >
              <CircleAlert
                className="mt-0.5 size-4 shrink-0"
                aria-hidden="true"
              />
              <p>{formError}</p>
            </div>
          ) : null}

          {hasSubmitted && errorCount > 0 ? (
            <p role="alert" className="sr-only">
              {errorCount === 1
                ? "There is 1 problem with this form. Please review the highlighted field."
                : `There are ${errorCount} problems with this form. Please review the highlighted fields.`}
            </p>
          ) : null}

          <fieldset className="space-y-4">
            <legend className="text-xs font-semibold uppercase tracking-[0.08em] text-ink-subtle">
              Payment target
            </legend>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Select
                label="Resident"
                name="residentId"
                value={residentId}
                onChange={(event) =>
                  handleResidentChange(event.target.value)
                }
                disabled={isPending || targets.length === 0}
              >
                {targets.length === 0 ? (
                  <option value="">No outstanding balances</option>
                ) : null}
                {targets.map((target) => (
                  <option key={target.residentId} value={target.residentId}>
                    {target.residentName} · Room {target.roomNumber}
                  </option>
                ))}
              </Select>

              <Select
                label="Rent obligation (billing month)"
                name="obligationId"
                value={values.obligationId}
                error={fieldErrors.obligationId}
                onChange={(event) =>
                  handleObligationChange(event.target.value)
                }
                disabled={isPending || !selectedResident}
              >
                {!selectedResident ? (
                  <option value="">Select a resident first</option>
                ) : null}
                {selectedResident?.obligations.map((obligation) => (
                  <option
                    key={obligation.obligationId}
                    value={obligation.obligationId}
                  >
                    {obligation.billingMonthLabel} — {obligation.outstandingLabel}{" "}
                    outstanding
                  </option>
                ))}
              </Select>
            </div>

            {selectedResident && selectedObligation ? (
              <div className="rounded-xl border border-line bg-canvas/60 px-4 py-3.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-sm font-medium text-ink">
                    {selectedObligation.billingMonthLabel}
                  </p>
                  <Badge variant={obligationStatusBadge[selectedObligation.status]}>
                    {selectedObligation.statusLabel}
                  </Badge>
                </div>
                <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2.5 text-xs sm:grid-cols-4">
                  <div>
                    <dt className="text-ink-subtle">Rent billed</dt>
                    <dd className="mt-0.5 font-medium text-ink tabular-nums">
                      {selectedObligation.amountDueLabel}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-ink-subtle">Paid so far</dt>
                    <dd className="mt-0.5 font-medium text-ink tabular-nums">
                      {selectedObligation.amountPaidLabel}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-ink-subtle">Outstanding</dt>
                    <dd className="mt-0.5 font-semibold text-red-700 tabular-nums">
                      {selectedObligation.outstandingLabel}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-ink-subtle">Due date</dt>
                    <dd className="mt-0.5 text-ink-muted">
                      {selectedObligation.dueDateLabel}
                    </dd>
                  </div>
                </dl>
              </div>
            ) : (
              <p className="rounded-xl border border-amber-200 bg-amber-50/70 px-3.5 py-3 text-sm leading-5 text-amber-900">
                There is no outstanding rent obligation to record a payment
                against right now. Close this dialog and refresh the page.
              </p>
            )}
          </fieldset>

          <fieldset className="space-y-4">
            <legend className="text-xs font-semibold uppercase tracking-[0.08em] text-ink-subtle">
              Payment details
            </legend>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Input
                inputRef={amountInputRef}
                name="amount"
                inputMode="numeric"
                label="Payment amount (₹)"
                placeholder="e.g. 2000"
                autoComplete="off"
                hint={
                  selectedObligation
                    ? `Whole rupees. Up to ${selectedObligation.outstandingLabel} outstanding — partial payments are allowed.`
                    : "Whole rupees. Partial payments are allowed."
                }
                value={values.amount}
                error={fieldErrors.amount}
                onChange={(event) => handleChange("amount", event.target.value)}
                onBlur={() => handleBlur("amount")}
                disabled={isPending}
              />

              <Select
                label="Payment method"
                name="method"
                value={values.method}
                error={fieldErrors.method}
                onChange={(event) =>
                  handleChange("method", event.target.value)
                }
                onBlur={() => handleBlur("method")}
                disabled={isPending}
              >
                {PAYMENT_METHODS.map((method) => (
                  <option key={method} value={method}>
                    {PAYMENT_METHOD_LABELS[method]}
                  </option>
                ))}
              </Select>

              <Input
                name="paidOn"
                type="date"
                label="Payment date"
                max={asOfDate}
                hint={`Cannot be after ${asOfDateLabel}.`}
                value={values.paidOn}
                error={fieldErrors.paidOn}
                onChange={(event) => handleChange("paidOn", event.target.value)}
                onBlur={() => handleBlur("paidOn")}
                disabled={isPending}
              />

              <Select
                label="Payment status"
                name="status"
                value={values.status}
                error={fieldErrors.status}
                aria-describedby={statusHelpId}
                onChange={(event) =>
                  handleChange("status", event.target.value)
                }
                onBlur={() => handleBlur("status")}
                disabled={isPending}
              >
                {STATUS_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </Select>
            </div>

            <p
              id={statusHelpId}
              className="flex items-start gap-2 rounded-lg bg-slate-50 px-3 py-2.5 text-xs leading-5 text-ink-muted"
            >
              <Info
                className="mt-0.5 size-3.5 shrink-0 text-ink-subtle"
                aria-hidden="true"
              />
              <span>
                Mark <span className="font-medium text-ink">Paid</span> only
                after the money is received and verified. A transaction
                reference or payment screenshot never marks a payment as
                collected automatically — Pending and Failed attempts are kept
                in history but do not reduce the outstanding balance.
              </span>
            </p>
          </fieldset>

          <fieldset className="space-y-4">
            <legend className="text-xs font-semibold uppercase tracking-[0.08em] text-ink-subtle">
              Reference &amp; notes (optional)
            </legend>
            <Input
              name="transactionRef"
              label="Transaction reference (optional)"
              placeholder="e.g. UPI / UTR / cheque number"
              autoComplete="off"
              maxLength={PAYMENT_REFERENCE_MAX_LENGTH}
              hint="Recorded for reference only. It does not change the payment status."
              value={values.transactionRef}
              error={fieldErrors.transactionRef}
              onChange={(event) =>
                handleChange("transactionRef", event.target.value)
              }
              onBlur={() => handleBlur("transactionRef")}
              disabled={isPending}
            />

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor={notesId}
                className="text-sm font-medium leading-5 text-ink"
              >
                Notes (optional)
              </label>
              <textarea
                id={notesId}
                name="notes"
                rows={2}
                maxLength={PAYMENT_NOTES_MAX_LENGTH}
                placeholder="e.g. Paid in cash at the office"
                aria-invalid={notesError ? true : undefined}
                aria-describedby={
                  notesError
                    ? `${notesId}-error`
                    : `${notesHintId}`
                }
                value={values.notes}
                onChange={(event) => handleChange("notes", event.target.value)}
                onBlur={() => handleBlur("notes")}
                disabled={isPending}
                className={cn(
                  "w-full resize-y rounded-lg border border-line bg-white px-3 py-2 text-sm leading-6 text-ink shadow-xs transition-colors placeholder:text-slate-400 focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-600/20 disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-ink-subtle",
                  notesError &&
                    "border-red-500 focus:border-red-600 focus:ring-red-600/20",
                )}
              />
              {notesError ? (
                <p
                  id={`${notesId}-error`}
                  className="text-xs leading-5 text-red-600"
                >
                  {notesError}
                </p>
              ) : (
                <p
                  id={notesHintId}
                  className="text-xs leading-5 text-ink-subtle"
                >
                  Shown with this payment in history and on the resident&apos;s
                  rent record.
                </p>
              )}
            </div>
          </fieldset>
        </div>

        <div className="flex flex-col-reverse gap-2 border-t border-line bg-canvas/60 px-5 py-4 sm:flex-row sm:justify-end sm:px-6">
          <Button variant="secondary" onClick={handleClose} disabled={isPending}>
            Cancel
          </Button>
          <Button
            type="submit"
            disabled={isPending || !selectedObligation || targets.length === 0}
          >
            {isPending ? (
              <Loader2
                className="size-4 animate-spin motion-reduce:animate-none"
                aria-hidden="true"
              />
            ) : null}
            {isPending ? "Recording payment…" : "Record payment"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
