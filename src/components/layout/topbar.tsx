"use client";

import { ChevronRight, Menu } from "lucide-react";
import { usePathname } from "next/navigation";
import type { RefObject } from "react";

import { Logo } from "@/components/layout/logo";
import { findNavItem } from "@/lib/navigation";

export interface TopbarProps {
  menuButtonRef: RefObject<HTMLButtonElement | null>;
  isMobileNavOpen: boolean;
  onOpenMobileNav: () => void;
}

export function Topbar({
  menuButtonRef,
  isMobileNavOpen,
  onOpenMobileNav,
}: TopbarProps) {
  const pathname = usePathname();
  const currentItem = findNavItem(pathname);

  return (
    <header className="sticky top-0 z-30 flex h-16 shrink-0 items-center gap-3 border-b border-line bg-white/85 px-4 backdrop-blur-md sm:px-6 lg:px-8">
      <button
        ref={menuButtonRef}
        type="button"
        onClick={onOpenMobileNav}
        aria-label="Open navigation menu"
        aria-haspopup="dialog"
        aria-expanded={isMobileNavOpen}
        aria-controls="mobile-navigation"
        className="-ml-1 inline-flex size-10 items-center justify-center rounded-lg text-ink-muted transition-colors hover:bg-slate-100 hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 lg:hidden"
      >
        <Menu className="size-5" aria-hidden="true" />
      </button>

      <div className="lg:hidden">
        <Logo />
      </div>

      <nav aria-label="Breadcrumb" className="hidden min-w-0 lg:block">
        <ol className="flex items-center gap-1.5 text-sm">
          <li className="text-ink-subtle">Workspace</li>
          <li aria-hidden="true">
            <ChevronRight className="size-4 text-slate-300" />
          </li>
          <li aria-current="page" className="font-medium text-ink">
            {currentItem?.label ?? "Overview"}
          </li>
        </ol>
      </nav>

      <div className="ml-auto flex items-center">
        <span className="hidden items-center gap-2 rounded-full border border-line bg-white px-3 py-1.5 text-xs font-medium text-ink-muted sm:inline-flex">
          <span
            aria-hidden="true"
            className="size-1.5 rounded-full bg-amber-500"
          />
          Preview · No data source connected
        </span>
      </div>
    </header>
  );
}
