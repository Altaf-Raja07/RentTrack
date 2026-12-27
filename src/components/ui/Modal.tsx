"use client";

import { useCallback, useEffect, useRef, type ReactNode, type RefObject } from "react";

import { useFocusTrap } from "@/hooks/useFocusTrap";
import { cn } from "@/lib/utils";

export interface ModalProps {
  /** id of the element (usually the dialog heading) that names the dialog. */
  labelledBy: string;
  /** Optional id of the element describing the dialog. */
  describedBy?: string;
  /** Called on Escape, backdrop click or the close button unless busy. */
  onClose: () => void;
  /** Element focused when the dialog opens (defaults to the first focusable). */
  initialFocusRef?: RefObject<HTMLElement | null>;
  /** While false, Escape and backdrop clicks are ignored (e.g. saving). */
  dismissible?: boolean;
  className?: string;
  children: ReactNode;
}

/**
 * Accessible modal shell: bottom sheet on phones, centred dialog from `sm`
 * up. Focus is trapped inside, Escape/backdrop dismiss when allowed, page
 * scroll is locked, and focus returns to the trigger on close.
 */
export function Modal({
  labelledBy,
  describedBy,
  onClose,
  initialFocusRef,
  dismissible = true,
  className,
  children,
}: ModalProps) {
  const panelRef = useRef<HTMLDivElement>(null);
  const onCloseRef = useRef(onClose);
  const dismissibleRef = useRef(dismissible);

  useEffect(() => {
    onCloseRef.current = onClose;
    dismissibleRef.current = dismissible;
  });

  // Stable identity so the focus trap effect runs only on mount/unmount.
  const handleRequestClose = useCallback(() => {
    if (dismissibleRef.current) onCloseRef.current();
  }, []);

  useFocusTrap({
    active: true,
    containerRef: panelRef,
    initialFocusRef,
    onClose: handleRequestClose,
  });

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-4">
      <div
        aria-hidden="true"
        onClick={handleRequestClose}
        className="absolute inset-0 animate-fade-in bg-slate-900/40 backdrop-blur-[2px] motion-reduce:animate-none"
      />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={labelledBy}
        aria-describedby={describedBy}
        tabIndex={-1}
        className={cn(
          "relative z-10 flex max-h-[92dvh] w-full animate-slide-up flex-col overflow-hidden rounded-t-2xl border border-line bg-surface shadow-raised focus:outline-none motion-reduce:animate-none sm:max-w-lg sm:rounded-2xl",
          className,
        )}
      >
        {children}
      </div>
    </div>
  );
}
