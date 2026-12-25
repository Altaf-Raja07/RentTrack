import Link from "next/link";

import { cn } from "@/lib/utils";

export function LogoMark({ className }: { className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "inline-flex size-9 shrink-0 items-center justify-center rounded-[0.625rem] bg-brand-600 text-white shadow-xs",
        className,
      )}
    >
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="size-5"
      >
        <path d="M4 11.2 12 4.5l8 6.7" />
        <path d="M6.5 10v7.9c0 .9.7 1.6 1.6 1.6h7.8c.9 0 1.6-.7 1.6-1.6V10" />
        <path d="M10.2 19.5v-4.3c0-.6.5-1.1 1.1-1.1h1.4c.6 0 1.1.5 1.1 1.1v4.3" />
      </svg>
    </span>
  );
}

export interface LogoProps {
  /** When false, renders a non-interactive brand mark instead of a link. */
  href?: string | null;
  className?: string;
}

export function Logo({ href = "/dashboard", className }: LogoProps) {
  const content = (
    <>
      <LogoMark />
      <span className="text-[1.0625rem] font-semibold tracking-tight text-ink">
        Rent<span className="text-brand-700">Track</span>
      </span>
    </>
  );

  if (href === null) {
    return (
      <span className={cn("inline-flex items-center gap-2.5", className)}>
        {content}
      </span>
    );
  }

  return (
    <Link
      href={href}
      className={cn(
        "inline-flex items-center gap-2.5 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 focus-visible:ring-offset-2",
        className,
      )}
      aria-label="RentTrack — go to dashboard"
    >
      {content}
    </Link>
  );
}
