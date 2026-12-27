"use client";

import { CircleAlert, Loader2, type LucideIcon } from "lucide-react";
import {
  useId,
  useRef,
  useState,
  useTransition,
  type ReactNode,
} from "react";

import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { cn } from "@/lib/utils";

export interface ResidentConfirmDialogProps {
  title: string;
  /** Explanation of exactly what will (and will not) change. */
  description: ReactNode;
  confirmLabel: string;
  pendingLabel: string;
  icon: LucideIcon;
  tone: "danger" | "primary";
  onClose: () => void;
  /**
   * Runs the action. Return `null` on success (the parent closes the dialog
   * and shows feedback) or an error message to show inside the dialog.
   */
  onConfirm: () => Promise<string | null>;
}

/**
 * Confirmation dialog for deactivation and permanent deletion. Destructive
 * actions focus "Cancel" first so an accidental Enter never confirms them.
 */
export function ResidentConfirmDialog({
  title,
  description,
  confirmLabel,
  pendingLabel,
  icon: Icon,
  tone,
  onClose,
  onConfirm,
}: ResidentConfirmDialogProps) {
  const titleId = useId();
  const descriptionId = useId();
  const cancelRef = useRef<HTMLButtonElement>(null);
  const confirmRef = useRef<HTMLButtonElement>(null);
  const errorRef = useRef<HTMLDivElement>(null);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const isDanger = tone === "danger";

  function handleClose() {
    if (isPending) return;
    onClose();
  }

  function handleConfirm() {
    if (isPending) return;
    setError(null);

    startTransition(async () => {
      const message = await onConfirm();
      if (message) {
        setError(message);
        // Wait for the alert to render before moving focus to it.
        requestAnimationFrame(() => errorRef.current?.focus());
      }
    });
  }

  return (
    <Modal
      labelledBy={titleId}
      describedBy={descriptionId}
      onClose={handleClose}
      initialFocusRef={isDanger ? cancelRef : confirmRef}
      dismissible={!isPending}
      className="sm:max-w-md"
    >
      <div className="px-5 pb-5 pt-6 sm:px-6 sm:pt-6">
        <span
          aria-hidden="true"
          className={cn(
            "flex size-11 items-center justify-center rounded-full ring-1 ring-inset",
            isDanger
              ? "bg-red-50 text-red-600 ring-red-600/15"
              : "bg-brand-50 text-brand-600 ring-brand-600/15",
          )}
        >
          <Icon className="size-5" />
        </span>
        <h2
          id={titleId}
          className="mt-4 text-lg font-semibold tracking-tight text-ink"
        >
          {title}
        </h2>
        <div
          id={descriptionId}
          className="mt-2 space-y-2 text-sm leading-6 text-ink-muted"
        >
          {description}
        </div>

        {error ? (
          <div
            ref={errorRef}
            role="alert"
            tabIndex={-1}
            className="mt-4 flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-3.5 py-3 text-sm leading-5 text-red-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-red-600/40"
          >
            <CircleAlert
              className="mt-0.5 size-4 shrink-0"
              aria-hidden="true"
            />
            <p>{error}</p>
          </div>
        ) : null}
      </div>

      <div className="flex flex-col-reverse gap-2 border-t border-line bg-canvas/60 px-5 py-4 sm:flex-row sm:justify-end sm:px-6">
        <Button
          ref={cancelRef}
          variant="secondary"
          onClick={handleClose}
          disabled={isPending}
        >
          Cancel
        </Button>
        <Button
          ref={confirmRef}
          variant={isDanger ? "danger" : "primary"}
          onClick={handleConfirm}
          disabled={isPending}
        >
          {isPending ? (
            <Loader2
              className="size-4 animate-spin motion-reduce:animate-none"
              aria-hidden="true"
            />
          ) : null}
          {isPending ? pendingLabel : confirmLabel}
        </Button>
      </div>
    </Modal>
  );
}
