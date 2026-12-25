import { ArrowLeft, Compass } from "lucide-react";
import Link from "next/link";

import { Logo } from "@/components/layout/logo";
import { buttonStyles } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="flex min-h-dvh flex-col bg-canvas">
      <header className="flex h-16 shrink-0 items-center px-4 sm:px-6 lg:px-8">
        <Logo />
      </header>
      <main className="flex flex-1 items-center justify-center px-4 py-10 sm:px-6">
        <div className="w-full max-w-md rounded-card border border-line bg-surface p-8 text-center shadow-card sm:p-10">
          <div className="mx-auto flex size-12 items-center justify-center rounded-full bg-brand-50 text-brand-600 ring-1 ring-inset ring-brand-600/15">
            <Compass className="size-6" aria-hidden="true" />
          </div>
          <p className="mt-5 text-xs font-semibold uppercase tracking-[0.08em] text-ink-subtle">
            Error 404
          </p>
          <h1 className="mt-1.5 text-2xl font-semibold tracking-tight text-ink">
            Page not found
          </h1>
          <p className="mt-2 text-sm leading-6 text-ink-muted">
            The page you&apos;re looking for doesn&apos;t exist or may have been
            moved. Let&apos;s get you back to your workspace.
          </p>
          <Link
            href="/dashboard"
            className={buttonStyles({ className: "mt-6" })}
          >
            <ArrowLeft className="size-4" aria-hidden="true" />
            Back to dashboard
          </Link>
        </div>
      </main>
    </div>
  );
}
