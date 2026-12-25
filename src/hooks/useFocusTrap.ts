"use client";

import { useEffect, type RefObject } from "react";

const FOCUSABLE_SELECTOR = [
  "a[href]",
  "button:not([disabled])",
  "input:not([disabled])",
  "select:not([disabled])",
  "textarea:not([disabled])",
  '[tabindex]:not([tabindex="-1"])',
].join(",");

export interface UseFocusTrapOptions {
  /** Whether the dialog is currently open. */
  active: boolean;
  /** The dialog container. Focus is kept inside this element while active. */
  containerRef: RefObject<HTMLElement | null>;
  /** Element that receives focus when the dialog opens. */
  initialFocusRef?: RefObject<HTMLElement | null>;
  /** Called when the user presses Escape. */
  onClose: () => void;
}

/**
 * Modal dialog behaviour: keeps keyboard focus inside the container,
 * closes on Escape, locks page scrolling, and restores focus and scroll
 * position when the dialog closes or unmounts.
 */
export function useFocusTrap({
  active,
  containerRef,
  initialFocusRef,
  onClose,
}: UseFocusTrapOptions): void {
  useEffect(() => {
    if (!active) return;

    const container = containerRef.current;
    if (!container) return;

    const previouslyFocused =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;
    const previousOverflow = document.body.style.overflow;

    document.body.style.overflow = "hidden";

    const firstFocusable = container.querySelector<HTMLElement>(
      FOCUSABLE_SELECTOR,
    );
    (initialFocusRef?.current ?? firstFocusable ?? container).focus();

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
        return;
      }

      if (event.key !== "Tab") return;

      const currentContainer = containerRef.current;
      if (!currentContainer) return;

      const focusable = Array.from(
        currentContainer.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR),
      );
      const first = focusable[0];
      const last = focusable[focusable.length - 1];

      if (!first || !last) {
        event.preventDefault();
        return;
      }

      const activeElement = document.activeElement;
      const focusIsInside =
        activeElement instanceof Node && currentContainer.contains(activeElement);

      if (event.shiftKey) {
        if (!focusIsInside || activeElement === first) {
          event.preventDefault();
          last.focus();
        }
      } else if (!focusIsInside || activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }

    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = previousOverflow;
      previouslyFocused?.focus();
    };
  }, [active, containerRef, initialFocusRef, onClose]);
}
