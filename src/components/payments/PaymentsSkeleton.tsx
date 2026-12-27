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

function StatCardSkeleton() {
  return (
    <div className="flex flex-col rounded-card border border-line bg-surface p-5 shadow-card">
      <div className="flex items-start justify-between gap-3">
        <SkeletonBlock className="h-4 w-24" />
        <SkeletonBlock className="size-9 shrink-0 rounded-lg bg-slate-100" />
      </div>
      <SkeletonBlock className="mt-3 h-8 w-24" />
      <SkeletonBlock className="mt-6 h-3 w-full max-w-44" />
    </div>
  );
}

function PanelSkeleton() {
  return (
    <Card aria-hidden="true" className="overflow-hidden">
      <div className="space-y-2 border-b border-line px-6 py-5">
        <SkeletonBlock className="h-5 w-40" />
        <SkeletonBlock className="h-3.5 w-full max-w-56" />
      </div>
      <div className="space-y-3.5 px-6 py-5">
        <SkeletonBlock className="h-10 w-full rounded-lg" />
        <SkeletonBlock className="h-3.5 w-full" />
        <SkeletonBlock className="h-3.5 w-5/6" />
        <SkeletonBlock className="h-3.5 w-2/3" />
      </div>
    </Card>
  );
}

function ListCardSkeleton({ rows = 6 }: { rows?: number }) {
  return (
    <Card aria-hidden="true" className="overflow-hidden p-5">
      <div className="space-y-4">
        {Array.from({ length: rows }).map((_, index) => (
          <div key={index} className="flex items-center gap-3">
            <SkeletonBlock className="size-9 shrink-0 rounded-full" />
            <div className="min-w-0 flex-1 space-y-2">
              <SkeletonBlock className="h-3.5 w-full max-w-36" />
              <SkeletonBlock className="h-3 w-full max-w-24" />
            </div>
            <SkeletonBlock className="hidden h-3.5 w-16 sm:block" />
            <SkeletonBlock className="hidden h-3.5 w-20 md:block" />
            <SkeletonBlock className="hidden h-5 w-16 rounded-full sm:block" />
          </div>
        ))}
      </div>
    </Card>
  );
}

/** Loading placeholder for the Rent & Payments page. */
export function PaymentsPageSkeleton() {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-busy="true"
      className="space-y-6"
    >
      <p className="sr-only">Loading rent and payments…</p>
      <div aria-hidden="true" className="space-y-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="space-y-2.5">
            <SkeletonBlock className="h-8 w-52 max-w-full" />
            <SkeletonBlock className="h-4 w-80 max-w-full" />
          </div>
          <div className="flex flex-wrap gap-2">
            <SkeletonBlock className="h-10 w-36 rounded-lg" />
            <SkeletonBlock className="h-10 w-32 rounded-lg" />
            <SkeletonBlock className="h-10 w-36 rounded-lg" />
          </div>
        </div>

        <div className="flex items-start gap-3 rounded-xl border border-line bg-surface px-4 py-4">
          <SkeletonBlock className="mt-0.5 size-4 shrink-0 rounded-full" />
          <div className="min-w-0 flex-1 space-y-2">
            <SkeletonBlock className="h-3.5 w-full max-w-xl" />
            <SkeletonBlock className="h-3.5 w-2/3 max-w-md" />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 4 }).map((_, index) => (
            <StatCardSkeleton key={index} />
          ))}
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <PanelSkeleton />
          <PanelSkeleton />
          <PanelSkeleton />
        </div>

        <div className="space-y-4">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
            <SkeletonBlock className="h-10 w-full rounded-lg lg:max-w-md" />
            <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
              <div className="space-y-1.5">
                <SkeletonBlock className="h-4 w-24" />
                <SkeletonBlock className="h-10 w-48 rounded-lg" />
              </div>
              <div className="space-y-1.5">
                <SkeletonBlock className="h-4 w-14" />
                <SkeletonBlock className="h-10 w-60 rounded-lg" />
              </div>
            </div>
          </div>
          <ListCardSkeleton rows={7} />
        </div>

        <ListCardSkeleton rows={5} />
      </div>
    </div>
  );
}
