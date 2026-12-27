"use client";

import { X } from "lucide-react";
import { usePathname } from "next/navigation";
import {
  useCallback,
  useRef,
  useState,
  type ReactNode,
} from "react";

import { Header } from "@/components/layout/Header";
import { Logo } from "@/components/layout/Logo";
import { Sidebar, SidebarNavigation } from "@/components/layout/Sidebar";
import { SidebarFooter } from "@/components/layout/SidebarFooter";
import { ToastProvider } from "@/components/ui/Toast";
import { useFocusTrap } from "@/hooks/useFocusTrap";

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const [openPathname, setOpenPathname] = useState<string | null>(null);
  const [lastPathname, setLastPathname] = useState(pathname);

  // Close the drawer whenever the route changes (including browser back/forward).
  if (lastPathname !== pathname) {
    setLastPathname(pathname);
    if (openPathname !== null) {
      setOpenPathname(null);
    }
  }

  const isMobileNavOpen = openPathname !== null && openPathname === pathname;

  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const drawerRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  const openMobileNav = useCallback(() => {
    setOpenPathname(pathname);
  }, [pathname]);

  const closeMobileNav = useCallback(() => {
    setOpenPathname(null);
  }, []);

  useFocusTrap({
    active: isMobileNavOpen,
    containerRef: drawerRef,
    initialFocusRef: closeButtonRef,
    onClose: closeMobileNav,
  });

  return (
    <ToastProvider>
      <div className="min-h-dvh bg-canvas">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-lg focus:bg-brand-600 focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-white focus:shadow-raised"
        >
          Skip to main content
        </a>

        <Sidebar />

        <div className="flex min-h-dvh flex-col lg:pl-[17rem]">
          <Header
            menuButtonRef={menuButtonRef}
            isMobileNavOpen={isMobileNavOpen}
            onOpenMobileNav={openMobileNav}
          />
          <main
            id="main-content"
            tabIndex={-1}
            className="flex-1 focus:outline-none"
          >
            <div className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
              {children}
            </div>
          </main>
        </div>

        {isMobileNavOpen ? (
          <div
            id="mobile-navigation"
            role="dialog"
            aria-modal="true"
            aria-label="Navigation menu"
            className="fixed inset-0 z-50 lg:hidden"
          >
            <div
              aria-hidden="true"
              onClick={closeMobileNav}
              className="absolute inset-0 animate-fade-in bg-slate-900/40 backdrop-blur-[2px] motion-reduce:animate-none"
            />
            <div
              ref={drawerRef}
              className="absolute inset-y-0 left-0 flex w-[17.5rem] max-w-[85vw] animate-slide-in-left flex-col bg-surface shadow-raised motion-reduce:animate-none"
            >
              <div className="flex h-16 shrink-0 items-center justify-between gap-3 border-b border-line px-4">
                <Logo href={null} />
                <button
                  ref={closeButtonRef}
                  type="button"
                  onClick={closeMobileNav}
                  aria-label="Close navigation menu"
                  className="inline-flex size-9 items-center justify-center rounded-lg text-ink-muted transition-colors hover:bg-slate-100 hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600"
                >
                  <X className="size-5" aria-hidden="true" />
                </button>
              </div>
              <div className="flex-1 overflow-y-auto px-3 py-4">
                <SidebarNavigation onNavigate={closeMobileNav} />
              </div>
              <div className="shrink-0 border-t border-line p-3">
                <SidebarFooter />
              </div>
            </div>
          </div>
        ) : null}
      </div>
    </ToastProvider>
  );
}
