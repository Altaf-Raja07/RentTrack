"use client";

import { CircleAlert, Loader2, X } from "lucide-react";
import {
  useEffect,
  useId,
  useRef,
  useState,
  useTransition,
  type FormEvent,
} from "react";

import {
  createResidentAction,
  updateResidentAction,
} from "@/app/(app)/residents/actions";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Modal } from "@/components/ui/Modal";
import {
  getFirstErrorField,
  validateResidentFormValues,
} from "@/lib/resident-validation";
import type { IsoDate } from "@/types/rent";
import type {
  ResidentField,
  ResidentFieldErrors,
  ResidentFormValues,
  ResidentMutationSuccess,
} from "@/types/residents";

export interface ResidentFormDialogProps {
  mode: "create" | "edit";
  /** Required in edit mode: the resident being updated. */
  residentId?: string;
  /** Values the form starts with (blank for a new resident, prefilled for edit). */
  initialValues: ResidentFormValues;
  /** Dataset reference date; joining dates after it are rejected. */
  asOfDate: IsoDate;
  asOfDateLabel: string;
  onClose: () => void;
  onSuccess: (
    result: ResidentMutationSuccess,
    mode: "create" | "edit",
  ) => void;
}

/**
 * Add / edit resident dialog. Parent mounts it only while open, so every
 * opening starts from fresh initial values and a clean error state.
 *
 * The same pure validation module runs here (instant inline errors) and again
 * in the server action (authoritative check, including room conflicts).
 */
export function ResidentFormDialog({
  mode,
  residentId,
  initialValues,
  asOfDate,
  asOfDateLabel,
  onClose,
  onSuccess,
}: ResidentFormDialogProps) {
  const titleId = useId();
  const descriptionId = useId();
  const helpId = useId();

  const [values, setValues] = useState<ResidentFormValues>(initialValues);
  const [fieldErrors, setFieldErrors] = useState<ResidentFieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [hasSubmitted, setHasSubmitted] = useState(false);
  const [isPending, startTransition] = useTransition();

  const formRef = useRef<HTMLFormElement>(null);
  const nameInputRef = useRef<HTMLInputElement>(null);
  const formErrorRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (formError) formErrorRef.current?.focus();
  }, [formError]);

  const isEdit = mode === "edit";
  const errorCount = Object.keys(fieldErrors).length;

  function focusField(field: ResidentField) {
    formRef.current
      ?.querySelector<HTMLElement>(`[name="${field}"]`)
      ?.focus();
  }

  function handleChange(field: ResidentField, value: string) {
    const nextValues = { ...values, [field]: value };
    setValues(nextValues);
    if (formError) setFormError(null);

    // After the first submit (or once an error is showing), re-check live so
    // messages clear as soon as the value is fixed.
    if (hasSubmitted || errorCount > 0) {
      const validation = validateResidentFormValues(nextValues, { asOfDate });
      setFieldErrors(validation.ok ? {} : validation.fieldErrors);
    }
  }

  function handleBlur(field: ResidentField) {
    if (hasSubmitted || !values[field].trim()) return;

    const validation = validateResidentFormValues(values, { asOfDate });
    setFieldErrors((previous) => {
      if (validation.ok) return {};
      const next = { ...previous };
      const message = validation.fieldErrors[field];
      if (message) {
        next[field] = message;
      } else {
        delete next[field];
      }
      return next;
    });
  }

  function handleClose() {
    if (isPending) return;
    onClose();
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isPending) return;

    setFormError(null);
    setHasSubmitted(true);

    const validation = validateResidentFormValues(values, { asOfDate });
    if (!validation.ok) {
      setFieldErrors(validation.fieldErrors);
      const firstField = getFirstErrorField(validation.fieldErrors);
      if (firstField) focusField(firstField);
      return;
    }

    setFieldErrors({});
    startTransition(async () => {
      const result = isEdit
        ? await updateResidentAction(residentId ?? "", values)
        : await createResidentAction(values);

      if (result.ok) {
        onSuccess(result, mode);
        return;
      }

      const serverFieldErrors = result.fieldErrors ?? {};
      if (Object.keys(serverFieldErrors).length > 0) {
        setFieldErrors(serverFieldErrors);
        const firstField = getFirstErrorField(serverFieldErrors);
        if (firstField) focusField(firstField);
        return;
      }

      setFormError(result.message);
    });
  }

  const description = isEdit
    ? `Update ${initialValues.name || "this resident"}'s details. Rent obligations and payment history are kept exactly as they are.`
    : `Add a resident's contact, room and rent details. Fields are required unless marked optional.`;

  return (
    <Modal
      labelledBy={titleId}
      describedBy={descriptionId}
      onClose={handleClose}
      initialFocusRef={nameInputRef}
      dismissible={!isPending}
      className="sm:max-w-2xl"
    >
      <div className="flex items-start justify-between gap-4 border-b border-line px-5 py-4 sm:px-6">
        <div className="min-w-0">
          <h2
            id={titleId}
            className="text-base font-semibold tracking-tight text-ink"
          >
            {isEdit ? "Edit resident" : "Add resident"}
          </h2>
          <p
            id={descriptionId}
            className="mt-1 text-sm leading-5 text-ink-muted"
          >
            {description}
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
              Resident details
            </legend>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Input
                inputRef={nameInputRef}
                name="name"
                label="Full name"
                placeholder="e.g. Rahul Verma"
                autoComplete="off"
                value={values.name}
                error={fieldErrors.name}
                onChange={(event) => handleChange("name", event.target.value)}
                onBlur={() => handleBlur("name")}
              />
              <Input
                name="phone"
                type="tel"
                inputMode="tel"
                label="Phone number"
                placeholder="e.g. 98765 43210"
                hint="10-digit Indian mobile number."
                autoComplete="off"
                value={values.phone}
                error={fieldErrors.phone}
                onChange={(event) => handleChange("phone", event.target.value)}
                onBlur={() => handleBlur("phone")}
              />
              <Input
                name="email"
                type="email"
                inputMode="email"
                label="Email (optional)"
                placeholder="e.g. name@example.com"
                autoComplete="off"
                value={values.email}
                error={fieldErrors.email}
                onChange={(event) => handleChange("email", event.target.value)}
                onBlur={() => handleBlur("email")}
              />
              <Input
                name="roomNumber"
                label="Room number"
                placeholder="e.g. 202"
                hint="Only one active resident can occupy a room."
                autoComplete="off"
                value={values.roomNumber}
                error={fieldErrors.roomNumber}
                onChange={(event) =>
                  handleChange("roomNumber", event.target.value)
                }
                onBlur={() => handleBlur("roomNumber")}
              />
            </div>
          </fieldset>

          <fieldset className="space-y-4">
            <legend className="text-xs font-semibold uppercase tracking-[0.08em] text-ink-subtle">
              Stay and rent
            </legend>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Input
                name="monthlyRent"
                inputMode="numeric"
                label="Monthly rent (₹)"
                placeholder="e.g. 8500"
                hint="Whole rupees per month."
                autoComplete="off"
                value={values.monthlyRent}
                error={fieldErrors.monthlyRent}
                onChange={(event) =>
                  handleChange("monthlyRent", event.target.value)
                }
                onBlur={() => handleBlur("monthlyRent")}
              />
              <Input
                name="securityDeposit"
                inputMode="numeric"
                label="Security deposit (₹)"
                placeholder="e.g. 8500"
                hint="Refundable deposit. Enter 0 if none was collected."
                autoComplete="off"
                value={values.securityDeposit}
                error={fieldErrors.securityDeposit}
                onChange={(event) =>
                  handleChange("securityDeposit", event.target.value)
                }
                onBlur={() => handleBlur("securityDeposit")}
              />
              <Input
                name="joinedOn"
                type="date"
                label="Joining date"
                max={asOfDate}
                hint={`Cannot be after ${asOfDateLabel}.`}
                value={values.joinedOn}
                error={fieldErrors.joinedOn}
                onChange={(event) =>
                  handleChange("joinedOn", event.target.value)
                }
                onBlur={() => handleBlur("joinedOn")}
              />
            </div>
          </fieldset>

          <fieldset className="space-y-4">
            <legend className="text-xs font-semibold uppercase tracking-[0.08em] text-ink-subtle">
              Emergency contact (optional)
            </legend>
            <p id={helpId} className="text-xs leading-5 text-ink-subtle">
              Add both a name and phone number, or leave both blank.
            </p>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Input
                name="emergencyContactName"
                label="Emergency contact name"
                placeholder="e.g. Suresh Verma"
                aria-describedby={helpId}
                autoComplete="off"
                value={values.emergencyContactName}
                error={fieldErrors.emergencyContactName}
                onChange={(event) =>
                  handleChange("emergencyContactName", event.target.value)
                }
                onBlur={() => handleBlur("emergencyContactName")}
              />
              <Input
                name="emergencyContactPhone"
                type="tel"
                inputMode="tel"
                label="Emergency contact phone"
                placeholder="e.g. 98765 43210"
                aria-describedby={helpId}
                autoComplete="off"
                value={values.emergencyContactPhone}
                error={fieldErrors.emergencyContactPhone}
                onChange={(event) =>
                  handleChange("emergencyContactPhone", event.target.value)
                }
                onBlur={() => handleBlur("emergencyContactPhone")}
              />
            </div>
          </fieldset>
        </div>

        <div className="flex flex-col-reverse gap-2 border-t border-line bg-canvas/60 px-5 py-4 sm:flex-row sm:justify-end sm:px-6">
          <Button variant="secondary" onClick={handleClose} disabled={isPending}>
            Cancel
          </Button>
          <Button type="submit" disabled={isPending}>
            {isPending ? (
              <Loader2
                className="size-4 animate-spin motion-reduce:animate-none"
                aria-hidden="true"
              />
            ) : null}
            {isPending
              ? "Saving…"
              : isEdit
                ? "Save changes"
                : "Add resident"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
