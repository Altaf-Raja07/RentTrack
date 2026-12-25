"use client";

import { ChevronDown, Settings } from "lucide-react";
import Link from "next/link";
import { useCallback, useId, useRef, useState } from "react";

import { useDismissable } from "@/hooks/useDismissable";
import { cn } from "@/lib/utils";

/** Header profile section with a popover linking to Settings. */
export function ProfileMenu() {
  const panelId = useId();
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  const close = useCallback(() => setOpen(false), []);
  useDismissable({ open, onDismiss: close, containerRef, triggerRef });

  return (
    <div ref={containerRef} className="relative">
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-label="Account menu for Admin"
        aria-expanded={open}
        aria-controls={panelId}
        className="flex items-center gap-2 rounded-lg p-1 transition-colors hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 sm:pr-2"
      >
        <span
          aria-hidden="true"
          className="flex size-8 shrink-0 items-center justify-center rounded-full bg-brand-100 text-xs font-semibold text-brand-800 ring-1 ring-inset ring-brand-600/15"
        >
          AD
        </span>
        <span className="hidden text-left sm:block">
          <span className="block text-sm font-medium leading-4 text-ink">
            Admin
          </span>
          <span className="mt-0.5 block text-[11px] leading-4 text-ink-subtle">
            PG Owner
          </span>
        </span>
        <ChevronDown
          aria-hidden="true"
          className={cn(
            "hidden size-4 text-ink-subtle transition-transform duration-150 sm:block",
            open && "rotate-180",
          )}
        />
      </button>

      {open ? (
        <div
          id={panelId}
          className="absolute right-0 top-full z-50 mt-2 w-64 animate-fade-in rounded-xl border border-line bg-surface p-1.5 shadow-raised motion-reduce:animate-none"
        >
          <div className="px-2.5 py-2">
            <p className="text-sm font-semibold text-ink">Admin</p>
            <p className="mt-0.5 text-xs text-ink-subtle">
              PG Owner · Demo workspace
            </p>
          </div>
          <div role="separator" className="my-1 h-px bg-line" />
          <Link
            href="/settings"
            onClick={close}
            className="flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm text-ink-muted transition-colors hover:bg-slate-100 hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600"
          >
            <Settings className="size-4 text-slate-400" aria-hidden="true" />
            Settings
          </Link>
          <p className="px-2.5 pb-1.5 pt-2 text-[11px] leading-4 text-ink-subtle">
            Local preview account — sign-in isn&apos;t enabled yet.
          </p>
        </div>
      ) : null}
    </div>
  );
}
