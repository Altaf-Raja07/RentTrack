"use client";

import { Menu } from "lucide-react";
import { usePathname } from "next/navigation";
import type { RefObject } from "react";

import { NotificationMenu } from "@/components/layout/NotificationMenu";
import { ProfileMenu } from "@/components/layout/ProfileMenu";
import { Badge } from "@/components/ui/Badge";
import { findNavItem } from "@/lib/navigation";

export interface HeaderProps {
  menuButtonRef: RefObject<HTMLButtonElement | null>;
  isMobileNavOpen: boolean;
  onOpenMobileNav: () => void;
}

export function Header({
  menuButtonRef,
  isMobileNavOpen,
  onOpenMobileNav,
}: HeaderProps) {
  const pathname = usePathname();
  const pageTitle = findNavItem(pathname)?.label ?? "Overview";

  return (
    <header className="sticky top-0 z-30 flex h-16 shrink-0 items-center gap-2 border-b border-line bg-white/85 px-4 backdrop-blur-md sm:gap-3 sm:px-6 lg:px-8">
      <button
        ref={menuButtonRef}
        type="button"
        onClick={onOpenMobileNav}
        aria-label="Open navigation menu"
        aria-haspopup="dialog"
        aria-expanded={isMobileNavOpen}
        aria-controls="mobile-navigation"
        className="-ml-1 inline-flex size-10 shrink-0 items-center justify-center rounded-lg text-ink-muted transition-colors hover:bg-slate-100 hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 lg:hidden"
      >
        <Menu className="size-5" aria-hidden="true" />
      </button>

      <div className="min-w-0 flex-1">
        <p className="truncate text-base font-semibold tracking-tight text-ink">
          {pageTitle}
        </p>
      </div>

      <div className="flex shrink-0 items-center gap-1 sm:gap-1.5">
        <Badge variant="warning" className="mr-1.5 hidden md:inline-flex">
          <span
            aria-hidden="true"
            className="size-1.5 rounded-full bg-amber-500"
          />
          Demo data
        </Badge>
        <NotificationMenu />
        <span
          aria-hidden="true"
          className="mx-1 hidden h-6 w-px bg-line sm:block"
        />
        <ProfileMenu />
      </div>
    </header>
  );
}
