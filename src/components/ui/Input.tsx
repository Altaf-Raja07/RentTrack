"use client";

import {
  useId,
  type InputHTMLAttributes,
  type ReactNode,
  type Ref,
} from "react";

import { cn } from "@/lib/utils";

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  hint?: string;
  error?: string;
  containerClassName?: string;
  /** Ref to the underlying input element, e.g. for initial dialog focus. */
  inputRef?: Ref<HTMLInputElement>;
  /** Decorative icon placed inside the field on the left, e.g. a search icon. */
  leadingIcon?: ReactNode;
  /** Interactive adornment placed inside the field on the right, e.g. a spinner or clear button. */
  trailingAdornment?: ReactNode;
}

export function Input({
  label,
  hint,
  error,
  id,
  className,
  containerClassName,
  inputRef,
  leadingIcon,
  trailingAdornment,
  "aria-describedby": ariaDescribedBy,
  ...props
}: InputProps) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const hintId = hint && !error ? `${inputId}-hint` : undefined;
  const errorId = error ? `${inputId}-error` : undefined;
  const describedBy =
    [ariaDescribedBy, hintId, errorId].filter(Boolean).join(" ") || undefined;

  return (
    <div className={cn("flex flex-col gap-1.5", containerClassName)}>
      {label ? (
        <label
          htmlFor={inputId}
          className="text-sm font-medium leading-5 text-ink"
        >
          {label}
        </label>
      ) : null}
      <div className="relative">
        {leadingIcon ? (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-ink-subtle"
          >
            {leadingIcon}
          </span>
        ) : null}
        <input
          ref={inputRef}
          id={inputId}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          className={cn(
            "h-10 w-full rounded-lg border border-line bg-white px-3 text-sm text-ink shadow-xs transition-colors placeholder:text-slate-400 focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-600/20 disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-ink-subtle",
            leadingIcon && "pl-9",
            trailingAdornment && "pr-10",
            error &&
              "border-red-500 focus:border-red-600 focus:ring-red-600/20",
            className,
          )}
          {...props}
        />
        {trailingAdornment ? (
          <span className="absolute inset-y-0 right-1.5 flex items-center">
            {trailingAdornment}
          </span>
        ) : null}
      </div>
      {error ? (
        <p id={errorId} className="text-xs leading-5 text-red-600">
          {error}
        </p>
      ) : hint ? (
        <p id={hintId} className="text-xs leading-5 text-ink-subtle">
          {hint}
        </p>
      ) : null}
    </div>
  );
}
