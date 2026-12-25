"use client";

import { CircleAlert, RotateCcw } from "lucide-react";
import { useRouter } from "next/navigation";
import { useTransition } from "react";

import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { cn } from "@/lib/utils";

export interface SectionErrorProps {
  /** Section-specific heading, e.g. "Monthly collection unavailable". */
  title: string;
  /** Short, user-facing explanation. */
  message: string;
  className?: string;
}

/**
 * Recoverable error state for one dashboard section. "Try again" refreshes
 * the route's server components without discarding client-side navigation.
 */
export function SectionError({ title, message, className }: SectionErrorProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  return (
    <Card
      role="alert"
      className={cn(
        "flex h-full flex-col items-center justify-center px-6 py-10 text-center",
        className,
      )}
    >
      <div className="flex size-11 items-center justify-center rounded-full bg-red-50 text-red-600 ring-1 ring-inset ring-red-600/15">
        <CircleAlert className="size-5" aria-hidden="true" />
      </div>
      <h2 className="mt-3.5 text-base font-semibold tracking-tight text-ink">
        {title}
      </h2>
      <p className="mt-1.5 max-w-sm text-sm leading-6 text-ink-muted">
        {message}
      </p>
      <Button
        variant="secondary"
        size="sm"
        className="mt-5"
        onClick={() => startTransition(() => router.refresh())}
        disabled={isPending}
      >
        <RotateCcw
          className={cn(
            "size-3.5",
            isPending && "animate-spin motion-reduce:animate-none",
          )}
          aria-hidden="true"
        />
        {isPending ? "Retrying…" : "Try again"}
      </Button>
    </Card>
  );
}
