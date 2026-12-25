"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { navSections } from "@/lib/navigation";
import { cn } from "@/lib/utils";

export interface SidebarNavProps {
  onNavigate?: () => void;
}

export function SidebarNav({ onNavigate }: SidebarNavProps) {
  const pathname = usePathname();

  return (
    <nav aria-label="Main navigation" className="flex flex-col gap-6">
      {navSections.map((section) => (
        <div key={section.label}>
          <p className="px-3 text-[0.6875rem] font-semibold uppercase tracking-[0.08em] text-ink-subtle">
            {section.label}
          </p>
          <ul className="mt-2 flex flex-col gap-0.5">
            {section.items.map((item) => {
              const isActive =
                pathname === item.href || pathname.startsWith(`${item.href}/`);
              const Icon = item.icon;

              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    onClick={onNavigate}
                    aria-current={isActive ? "page" : undefined}
                    className={cn(
                      "group flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 focus-visible:ring-offset-1",
                      isActive
                        ? "bg-brand-50 font-medium text-brand-800"
                        : "text-ink-muted hover:bg-slate-100/80 hover:text-ink",
                    )}
                  >
                    <Icon
                      aria-hidden="true"
                      strokeWidth={isActive ? 2.1 : 1.8}
                      className={cn(
                        "size-[1.125rem] shrink-0 transition-colors duration-150",
                        isActive
                          ? "text-brand-600"
                          : "text-slate-400 group-hover:text-ink-muted",
                      )}
                    />
                    <span className="truncate">{item.label}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </nav>
  );
}
