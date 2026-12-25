"use client";

import { CircleAlert, RotateCcw } from "lucide-react";
import Link from "next/link";
import { useEffect } from "react";

import { Button, buttonStyles } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";

function getErrorDigest(error: unknown): string | undefined {
  if (typeof error !== "object" || error === null || !("digest" in error)) {
    return undefined;
  }
  return typeof error.digest === "string" ? error.digest : undefined;
}

export default function AppError({
  error,
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  const digest = getErrorDigest(error);

  return (
    <Card className="mx-auto mt-6 max-w-xl">
      <div className="flex flex-col items-center px-6 py-12 text-center sm:px-10">
        <div className="flex size-12 items-center justify-center rounded-full bg-red-50 text-red-600 ring-1 ring-inset ring-red-600/15">
          <CircleAlert className="size-6" aria-hidden="true" />
        </div>
        <h1 className="mt-4 text-lg font-semibold tracking-tight text-ink">
          Something went wrong
        </h1>
        <p className="mt-1.5 max-w-sm text-sm leading-6 text-ink-muted">
          This page couldn&apos;t be displayed. Your data hasn&apos;t been
          changed — try again, or head back to the dashboard.
        </p>
        {digest ? (
          <p className="mt-3 rounded-md bg-slate-100 px-2.5 py-1 font-mono text-xs text-ink-subtle">
            Reference: {digest}
          </p>
        ) : null}
        <div className="mt-6 flex flex-wrap items-center justify-center gap-2">
          <Button onClick={() => retry()}>
            <RotateCcw className="size-4" aria-hidden="true" />
            Try again
          </Button>
          <Link href="/dashboard" className={buttonStyles({ variant: "secondary" })}>
            Back to dashboard
          </Link>
        </div>
      </div>
    </Card>
  );
}
