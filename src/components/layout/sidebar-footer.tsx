import { version } from "../../../package.json";

export function SidebarFooter() {
  return (
    <div className="rounded-xl border border-line bg-canvas p-4">
      <div className="flex items-center gap-2">
        <span
          aria-hidden="true"
          className="size-1.5 rounded-full bg-amber-500 ring-4 ring-amber-500/15"
        />
        <p className="text-sm font-medium text-ink">Foundation preview</p>
      </div>
      <p className="mt-1.5 text-xs leading-5 text-ink-muted">
        Modules are being rolled out step by step. No live data is connected
        yet.
      </p>
      <p className="mt-3 text-[0.6875rem] font-medium uppercase tracking-[0.08em] text-ink-subtle">
        RentTrack v{version}
      </p>
    </div>
  );
}
