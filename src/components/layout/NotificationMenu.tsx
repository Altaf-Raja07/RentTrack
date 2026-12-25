"use client";

import {
  Bell,
  CalendarClock,
  CheckCircle2,
  TriangleAlert,
  type LucideIcon,
} from "lucide-react";
import { useCallback, useId, useRef, useState } from "react";

import { Badge } from "@/components/ui/Badge";
import { useDismissable } from "@/hooks/useDismissable";
import { demoDashboard } from "@/lib/demo-data";
import { cn } from "@/lib/utils";
import type { NotificationTone } from "@/types/dashboard";

const toneStyles: Record<
  NotificationTone,
  { icon: LucideIcon; tile: string }
> = {
  success: { icon: CheckCircle2, tile: "bg-brand-50 text-brand-600" },
  warning: { icon: CalendarClock, tile: "bg-amber-50 text-amber-600" },
  danger: { icon: TriangleAlert, tile: "bg-red-50 text-red-600" },
};

/**
 * Header bell with a popover of demo notifications. The "mark all as read"
 * action works locally; notifications reset on reload until real data exists.
 */
export function NotificationMenu() {
  const panelId = useId();
  const [notifications, setNotifications] = useState(() =>
    demoDashboard.notifications.map((notification) => ({
      ...notification,
      read: false,
    })),
  );
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  const close = useCallback(() => setOpen(false), []);
  useDismissable({ open, onDismiss: close, containerRef, triggerRef });

  const unreadCount = notifications.filter((item) => !item.read).length;

  function markAllAsRead() {
    setNotifications((current) =>
      current.map((item) => ({ ...item, read: true })),
    );
  }

  return (
    <div ref={containerRef} className="relative">
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-label={
          unreadCount > 0 ? `Notifications, ${unreadCount} unread` : "Notifications"
        }
        aria-expanded={open}
        aria-controls={panelId}
        className="relative inline-flex size-10 items-center justify-center rounded-lg text-ink-muted transition-colors hover:bg-slate-100 hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600"
      >
        <Bell className="size-5" aria-hidden="true" />
        {unreadCount > 0 ? (
          <span
            aria-hidden="true"
            className="absolute right-2.5 top-2.5 size-2 rounded-full bg-brand-600 ring-2 ring-white"
          />
        ) : null}
      </button>

      {open ? (
        <div
          id={panelId}
          className="absolute right-0 top-full z-50 mt-2 w-[19.5rem] max-w-[calc(100vw-2rem)] animate-fade-in rounded-xl border border-line bg-surface shadow-raised motion-reduce:animate-none"
        >
          <div className="flex items-center justify-between gap-3 border-b border-line px-4 py-3">
            <div className="flex items-center gap-2">
              <h2 className="text-sm font-semibold text-ink">Notifications</h2>
              <Badge variant="outline">Demo</Badge>
            </div>
            <button
              type="button"
              onClick={markAllAsRead}
              disabled={unreadCount === 0}
              className="rounded text-xs font-medium text-brand-700 transition-colors hover:text-brand-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 focus-visible:ring-offset-2 disabled:cursor-default disabled:text-ink-subtle"
            >
              Mark all as read
            </button>
          </div>

          <ul className="max-h-80 divide-y divide-line overflow-y-auto">
            {notifications.map((notification) => {
              const tone = toneStyles[notification.tone];
              const Icon = tone.icon;

              return (
                <li
                  key={notification.id}
                  className={cn(
                    "flex gap-3 px-4 py-3",
                    !notification.read && "bg-brand-50/40",
                  )}
                >
                  <span
                    className={cn(
                      "mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg",
                      tone.tile,
                    )}
                  >
                    <Icon className="size-4" aria-hidden="true" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium text-ink">
                      {notification.title}
                    </p>
                    <p className="mt-0.5 text-xs leading-5 text-ink-muted">
                      {notification.description}
                    </p>
                    <p className="mt-1 text-[11px] text-ink-subtle">
                      Demo · {notification.timeLabel}
                    </p>
                  </div>
                  {!notification.read ? (
                    <span
                      aria-hidden="true"
                      className="mt-1.5 size-1.5 shrink-0 rounded-full bg-brand-500"
                    />
                  ) : null}
                </li>
              );
            })}
          </ul>

          <p className="border-t border-line px-4 py-2.5 text-[11px] leading-4 text-ink-subtle">
            Sample alerts for preview only. Real payment notifications will
            appear once live data is connected.
          </p>
        </div>
      ) : null}
    </div>
  );
}
