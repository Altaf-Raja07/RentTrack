import {
  BarChart3,
  LayoutDashboard,
  Settings,
  Users,
  Wallet,
  type LucideIcon,
} from "lucide-react";

export interface NavItem {
  label: string;
  href: string;
  icon: LucideIcon;
}

export interface NavSection {
  label: string;
  items: NavItem[];
}

export const navSections: NavSection[] = [
  {
    label: "Workspace",
    items: [
      { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
      { label: "Residents", href: "/residents", icon: Users },
      { label: "Rent & Payments", href: "/rent", icon: Wallet },
      { label: "Reports", href: "/reports", icon: BarChart3 },
    ],
  },
  {
    label: "Manage",
    items: [{ label: "Settings", href: "/settings", icon: Settings }],
  },
];

const navItems = navSections.flatMap((section) => section.items);

/** Match a pathname to its navigation item (exact match or nested route). */
export function findNavItem(pathname: string): NavItem | undefined {
  return navItems.find(
    (item) => pathname === item.href || pathname.startsWith(`${item.href}/`),
  );
}
