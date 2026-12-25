"use client";

import { usePathname } from "next/navigation";

import { Logo } from "@/components/layout/Logo";
import { NavigationItem } from "@/components/layout/NavigationItem";
import { SidebarFooter } from "@/components/layout/SidebarFooter";
import { navSections } from "@/lib/navigation";

export interface SidebarNavigationProps {
  onNavigate?: () => void;
}

/** Navigation links shared by the desktop sidebar and the mobile drawer. */
export function SidebarNavigation({ onNavigate }: SidebarNavigationProps) {
  const pathname = usePathname();

  return (
    <nav aria-label="Main navigation" className="flex flex-col gap-6">
      {navSections.map((section) => (
        <div key={section.label}>
          <p className="px-3 text-[0.6875rem] font-semibold uppercase tracking-[0.08em] text-ink-subtle">
            {section.label}
          </p>
          <ul className="mt-2 flex flex-col gap-0.5">
            {section.items.map((item) => (
              <li key={item.href}>
                <NavigationItem
                  item={item}
                  isActive={
                    pathname === item.href ||
                    pathname.startsWith(`${item.href}/`)
                  }
                  onNavigate={onNavigate}
                />
              </li>
            ))}
          </ul>
        </div>
      ))}
    </nav>
  );
}

/** Fixed left sidebar shown from the `lg` breakpoint upwards. */
export function Sidebar() {
  return (
    <aside className="fixed inset-y-0 left-0 z-40 hidden w-[17rem] flex-col border-r border-line bg-surface lg:flex">
      <div className="flex h-16 shrink-0 items-center px-5">
        <Logo />
      </div>
      <div className="flex-1 overflow-y-auto px-3 py-4">
        <SidebarNavigation />
      </div>
      <div className="shrink-0 p-3">
        <SidebarFooter />
      </div>
    </aside>
  );
}
