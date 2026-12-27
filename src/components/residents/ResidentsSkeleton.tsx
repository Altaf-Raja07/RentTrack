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

function PageHeaderSkeleton() {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="space-y-2.5">
        <SkeletonBlock className="h-8 w-40 max-w-full" />
        <SkeletonBlock className="h-4 w-72 max-w-full" />
      </div>
      <SkeletonBlock className="h-10 w-36 rounded-lg" />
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

function ToolbarSkeleton() {
  return (
    <div
      aria-hidden="true"
      className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between"
    >
      <SkeletonBlock className="h-10 w-full rounded-lg lg:max-w-md" />
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
        <div className="space-y-1.5">
          <SkeletonBlock className="h-4 w-28" />
          <SkeletonBlock className="h-10 w-56 rounded-lg" />
        </div>
        <div className="space-y-1.5">
          <SkeletonBlock className="h-4 w-14" />
          <SkeletonBlock className="h-10 w-52 rounded-lg" />
        </div>
      </div>
    </div>
  );
}

function ListCardSkeleton() {
  return (
    <Card
      aria-hidden="true"
      className="overflow-hidden p-5"
    >
      <div className="space-y-4">
        {Array.from({ length: 6 }).map((_, index) => (
          <div key={index} className="flex items-center gap-3">
            <SkeletonBlock className="size-9 shrink-0 rounded-full" />
            <div className="min-w-0 flex-1 space-y-2">
              <SkeletonBlock className="h-3.5 w-full max-w-36" />
              <SkeletonBlock className="h-3 w-full max-w-24" />
            </div>
            <SkeletonBlock className="hidden h-3.5 w-16 sm:block" />
            <SkeletonBlock className="hidden h-3.5 w-28 md:block" />
            <SkeletonBlock className="hidden h-5 w-16 rounded-full sm:block" />
          </div>
        ))}
      </div>
    </Card>
  );
}

/** Loading placeholder for the Residents list page. */
export function ResidentsPageSkeleton() {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-busy="true"
      className="space-y-6"
    >
      <p className="sr-only">Loading residents…</p>
      <div aria-hidden="true" className="space-y-6">
        <PageHeaderSkeleton />
        <DemoNoticeSkeleton />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 4 }).map((_, index) => (
            <StatCardSkeleton key={index} />
          ))}
        </div>
        <div className="space-y-4">
          <ToolbarSkeleton />
          <ListCardSkeleton />
        </div>
      </div>
    </div>
  );
}

function InfoCardSkeleton({ rows = 4 }: { rows?: number }) {
  return (
    <Card aria-hidden="true" className="overflow-hidden">
      <div className="space-y-2 border-b border-line px-5 py-5">
        <SkeletonBlock className="h-5 w-36" />
        <SkeletonBlock className="h-3.5 w-full max-w-48" />
      </div>
      <div className="space-y-4 px-5 py-5">
        {Array.from({ length: rows }).map((_, index) => (
          <div key={index} className="flex items-center justify-between gap-4">
            <SkeletonBlock className="h-3.5 w-24" />
            <SkeletonBlock className="h-3.5 w-32 max-w-[55%]" />
          </div>
        ))}
      </div>
    </Card>
  );
}

/** Loading placeholder for a resident's details page. */
export function ResidentDetailSkeleton() {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-busy="true"
      className="space-y-6"
    >
      <p className="sr-only">Loading resident details…</p>
      <div aria-hidden="true" className="space-y-6">
        <SkeletonBlock className="h-4 w-28" />

        <Card className="p-5 sm:p-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div className="flex min-w-0 items-center gap-4">
              <SkeletonBlock className="size-14 shrink-0 rounded-full" />
              <div className="min-w-0 flex-1 space-y-2.5">
                <SkeletonBlock className="h-7 w-48 max-w-full" />
                <SkeletonBlock className="h-4 w-64 max-w-full" />
                <div className="flex gap-2">
                  <SkeletonBlock className="h-5 w-16 rounded-full" />
                  <SkeletonBlock className="h-5 w-20 rounded-full" />
                </div>
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              <SkeletonBlock className="h-10 w-32 rounded-lg" />
              <SkeletonBlock className="h-10 w-28 rounded-lg" />
            </div>
          </div>
        </Card>

        <DemoNoticeSkeleton />

        <div className="grid grid-cols-1 gap-6 xl:grid-cols-5">
          <div className="min-w-0 space-y-6 xl:col-span-3">
            <Card aria-hidden="true" className="overflow-hidden">
              <div className="space-y-2 border-b border-line px-6 py-5">
                <SkeletonBlock className="h-5 w-40" />
                <SkeletonBlock className="h-4 w-full max-w-72" />
              </div>
              <div className="space-y-5 px-6 py-5">
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  {Array.from({ length: 3 }).map((_, index) => (
                    <SkeletonBlock key={index} className="h-20 rounded-xl" />
                  ))}
                </div>
                {Array.from({ length: 3 }).map((_, index) => (
                  <div key={index} className="space-y-2.5">
                    <div className="flex items-center justify-between gap-4">
                      <SkeletonBlock className="h-4 w-32" />
                      <SkeletonBlock className="h-5 w-20 rounded-full" />
                    </div>
                    <SkeletonBlock className="h-3.5 w-full max-w-64" />
                  </div>
                ))}
              </div>
            </Card>
          </div>
          <div className="min-w-0 space-y-6 xl:col-span-2">
            <InfoCardSkeleton rows={3} />
            <InfoCardSkeleton rows={4} />
            <InfoCardSkeleton rows={2} />
          </div>
        </div>
      </div>
    </div>
  );
}
