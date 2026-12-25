"use client";

import { useEffect, type RefObject } from "react";

export interface UseDismissableOptions {
  /** Whether the popover is currently open. */
  open: boolean;
  /** Called when the user clicks outside or presses Escape. */
  onDismiss: () => void;
  /** Wrapper containing both the trigger and the popover panel. */
  containerRef: RefObject<HTMLElement | null>;
  /** Receives focus when the popover is dismissed with Escape. */
  triggerRef?: RefObject<HTMLElement | null>;
}

/**
 * Standard popover dismissal: closes on a pointer press outside the
 * container or on Escape, returning focus to the trigger on Escape.
 */
export function useDismissable({
  open,
  onDismiss,
  containerRef,
  triggerRef,
}: UseDismissableOptions): void {
  useEffect(() => {
    if (!open) return;

    function handlePointerDown(event: PointerEvent) {
      const container = containerRef.current;
      if (!container || !(event.target instanceof Node)) return;
      if (!container.contains(event.target)) {
        onDismiss();
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        onDismiss();
        triggerRef?.current?.focus();
      }
    }

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open, onDismiss, containerRef, triggerRef]);
}
