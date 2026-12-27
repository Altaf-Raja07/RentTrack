"use server";

import { revalidatePath } from "next/cache";

import {
  generateRentObligations,
  getRentGenerationPreview,
  recordPayment,
} from "@/lib/payment-service";
import type {
  PaymentFormValues,
  PaymentMutationResult,
  RentGenerationPreviewResult,
  RentGenerationResult,
} from "@/types/payments";

/**
 * Server Actions for the Rent & Payments module.
 *
 * Every action delegates to `src/lib/payment-service.ts`, which re-validates
 * untrusted input and enforces the financial integrity rules. Actions only
 * return plain, serialisable result objects — expected failures are returned,
 * never thrown.
 */

function revalidateFinancialViews() {
  revalidatePath("/payments");
  revalidatePath("/dashboard");
  // Resident detail pages show the same derived rent history, and resident
  // list/summary uses it too, so refresh the whole residents segment.
  revalidatePath("/residents", "layout");
}

export async function previewRentGenerationAction(
  month: string,
): Promise<RentGenerationPreviewResult> {
  return getRentGenerationPreview(month);
}

export async function generateRentAction(
  month: string,
): Promise<RentGenerationResult> {
  const result = await generateRentObligations(month);
  if (result.ok) revalidateFinancialViews();
  return result;
}

export async function recordPaymentAction(
  values: PaymentFormValues,
): Promise<PaymentMutationResult> {
  const result = await recordPayment(values);
  if (result.ok) revalidateFinancialViews();
  return result;
}
