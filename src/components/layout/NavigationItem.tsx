"use client";

import Link from "next/link";

import type { NavItem } from "@/lib/navigation";
import { cn } from "@/lib/utils";

export interface NavigationItemProps {
  item: NavItem;
  isActive: boolean;
  onNavigate?: () => void;
}

export function NavigationItem({
  item,
  isActive,
  onNavigate,
}: NavigationItemProps) {
  const Icon = item.icon;

  return (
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
          isActive ? "text-brand-600" : "text-slate-400 group-hover:text-ink-muted",
        )}
      />
      <span className="truncate">{item.label}</span>
    </Link>
  );
}
