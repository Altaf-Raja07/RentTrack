import { Info } from "lucide-react";

/**
 * Honest demo-mode notice for the Rent & Payments module. Rent bills and
 * payments are fictional sample records; changes live only in the running
 * demo server's memory.
 */
export function PaymentsDemoNotice() {
  return (
    <div
      role="note"
      className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50/70 px-4 py-3"
    >
      <Info
        className="mt-0.5 size-4 shrink-0 text-amber-600"
        aria-hidden="true"
      />
      <p className="text-sm leading-6 text-amber-900">
        <span className="font-semibold">Demo data.</span> Rent obligations and
        payments here are fictional sample records. Changes you make are kept
        only in this demo session&apos;s server memory and reset when the app
        restarts — nothing is saved to a shared database yet, and nothing here
        is a real payment receipt.
      </p>
    </div>
  );
}
