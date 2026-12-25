import { Card } from "@/components/ui/Card";
import { cn } from "@/lib/utils";

const pulseClassName = "animate-pulse motion-reduce:animate-none";
const skeletonTone = "rounded-md bg-slate-200/70";

function SkeletonBlock({ className }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={cn(skeletonTone, pulseClassName, className)}
    />
  );
}

function SkeletonAvatar({ size }: { size: "sm" | "md" }) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        "shrink-0 rounded-full bg-slate-200/70",
        size === "md" ? "size-9" : "size-8",
        pulseClassName,
      )}
    />
  );
}

function StatCardSkeleton() {
  return (
    <div className="flex flex-col rounded-card border border-line bg-surface p-5 shadow-card">
      <div className="flex items-start justify-between gap-3">
        <SkeletonBlock className="h-4 w-24" />
        <SkeletonBlock className="size-9 shrink-0 rounded-lg bg-slate-100" />
      </div>
      <SkeletonBlock className="mt-3 h-8 w-28" />
      <SkeletonBlock className="mt-6 h-3 w-full max-w-44" />
    </div>
  );
}

function CollectionCardSkeleton() {
  return (
    <Card className="flex h-full flex-col overflow-hidden">
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-line px-6 py-5">
        <div className="min-w-0 space-y-2">
          <SkeletonBlock className="h-5 w-40 max-w-full" />
          <SkeletonBlock className="h-4 w-full max-w-64" />
        </div>
        <div className="flex gap-4 pt-1">
          <SkeletonBlock className="h-3 w-16" />
          <SkeletonBlock className="h-3 w-14" />
        </div>
      </div>
      <div className="flex flex-1 flex-col px-6 pb-6 pt-5">
        <div className="flex flex-wrap gap-x-6 gap-y-2">
          <SkeletonBlock className="h-8 w-28" />
          <SkeletonBlock className="h-8 w-28" />
          <SkeletonBlock className="h-8 w-24" />
        </div>
        <SkeletonBlock className="mt-4 h-[272px] w-full rounded-xl" />
      </div>
    </Card>
  );
}

function UpcomingCardSkeleton() {
  return (
    <Card className="flex h-full flex-col overflow-hidden">
      <div className="space-y-2 border-b border-line px-5 py-5">
        <SkeletonBlock className="h-5 w-36" />
        <SkeletonBlock className="h-4 w-full max-w-52" />
      </div>
      <ul className="flex-1 divide-y divide-line">
        {Array.from({ length: 5 }).map((_, index) => (
          <li key={index} className="flex items-center gap-3 px-5 py-3.5">
            <SkeletonAvatar size="md" />
            <div className="min-w-0 flex-1 space-y-2">
              <SkeletonBlock className="h-3.5 w-full max-w-32" />
              <SkeletonBlock className="h-3 w-full max-w-24" />
            </div>
            <div className="flex shrink-0 flex-col items-end gap-1.5">
              <SkeletonBlock className="h-3.5 w-14" />
              <SkeletonBlock className="h-4 w-20 rounded-full" />
            </div>
          </li>
        ))}
      </ul>
    </Card>
  );
}

function RecentPaymentsCardSkeleton() {
  return (
    <Card className="overflow-hidden">
      <div className="flex items-start justify-between gap-4 border-b border-line px-6 py-5">
        <div className="min-w-0 space-y-2">
          <SkeletonBlock className="h-5 w-36 max-w-full" />
          <SkeletonBlock className="h-4 w-full max-w-56" />
        </div>
        <SkeletonBlock className="h-4 w-14 shrink-0" />
      </div>
      <div className="divide-y divide-line">
        {Array.from({ length: 4 }).map((_, index) => (
          <div key={index} className="flex items-center gap-3 px-6 py-3.5">
            <SkeletonAvatar size="sm" />
            <div className="min-w-0 flex-1 space-y-2">
              <SkeletonBlock className="h-3.5 w-full max-w-32" />
              <SkeletonBlock className="h-3 w-full max-w-20" />
            </div>
            <SkeletonBlock className="hidden h-4 w-20 sm:block" />
            <SkeletonBlock className="hidden h-4 w-20 md:block" />
            <SkeletonBlock className="h-4 w-16 shrink-0" />
          </div>
        ))}
      </div>
    </Card>
  );
}

/** Placeholder for the header month picker while month options load. */
export function MonthSelectorSkeleton() {
  return (
    <div aria-hidden="true" className="flex items-end gap-2">
      <div className="flex flex-col gap-1.5">
        <SkeletonBlock className="h-4 w-28" />
        <SkeletonBlock className="h-10 w-44 rounded-lg" />
      </div>
      <span className="mb-3 size-4" />
    </div>
  );
}

/** Placeholder for the dashboard data sections (metrics, chart, lists). */
export function DashboardSkeleton() {
  return (
    <div role="status" aria-live="polite" aria-busy="true" className="space-y-6">
      <p className="sr-only">Loading dashboard data…</p>

      <div
        aria-hidden="true"
        className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
      >
        {Array.from({ length: 4 }).map((_, index) => (
          <StatCardSkeleton key={index} />
        ))}
      </div>

      <div
        aria-hidden="true"
        className="grid grid-cols-1 gap-6 xl:grid-cols-5"
      >
        <div className="min-w-0 xl:col-span-3">
          <CollectionCardSkeleton />
        </div>
        <div className="min-w-0 xl:col-span-2">
          <UpcomingCardSkeleton />
        </div>
      </div>

      <div aria-hidden="true">
        <RecentPaymentsCardSkeleton />
      </div>
    </div>
  );
}

function PageHeaderSkeleton() {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="space-y-2.5">
        <SkeletonBlock className="h-8 w-56 max-w-full" />
        <SkeletonBlock className="h-4 w-64 max-w-full" />
      </div>
      <MonthSelectorSkeleton />
    </div>
  );
}

function DemoNoticeSkeleton() {
  return (
    <div
      aria-hidden="true"
      className="flex items-start gap-3 rounded-xl border border-line bg-surface px-4 py-4"
    >
      <SkeletonBlock className="mt-0.5 size-4 shrink-0 rounded-full" />
      <div className="min-w-0 flex-1 space-y-2">
        <SkeletonBlock className="h-3.5 w-full max-w-xl" />
        <SkeletonBlock className="h-3.5 w-2/3 max-w-md" />
      </div>
    </div>
  );
}

/** Full-page skeleton used by `app/(app)/dashboard/loading.tsx`. */
export function DashboardPageSkeleton() {
  return (
    <div className="space-y-6">
      <PageHeaderSkeleton />
      <DemoNoticeSkeleton />
      <DashboardSkeleton />
    </div>
  );
}
