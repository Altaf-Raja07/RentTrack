"use server";

import { revalidatePath } from "next/cache";

import {
  createResident,
  deactivateResident,
  deleteResident,
  updateResident,
} from "@/lib/resident-service";
import type {
  ResidentFormValues,
  ResidentMutationResult,
} from "@/types/residents";

/**
 * Server Actions for the Residents module.
 *
 * Every action delegates to `src/lib/resident-service.ts`, which re-validates
 * its input and enforces business rules. Actions never trust the client and
 * only ever return plain, serialisable result objects (expected failures are
 * returned, not thrown).
 */

function revalidateResidentViews(residentId?: string) {
  revalidatePath("/residents");
  if (residentId) revalidatePath(`/residents/${residentId}`);
  revalidatePath("/dashboard");
  // Rent obligations, payment targets and resident labels surface on the
  // Payments page, so keep it in sync with resident changes too.
  revalidatePath("/payments");
}

export async function createResidentAction(
  values: ResidentFormValues,
): Promise<ResidentMutationResult> {
  const result = await createResident(values);
  if (result.ok) revalidateResidentViews();
  return result;
}

export async function updateResidentAction(
  residentId: string,
  values: ResidentFormValues,
): Promise<ResidentMutationResult> {
  const result = await updateResident(residentId, values);
  if (result.ok) revalidateResidentViews(result.residentId);
  return result;
}

export async function deactivateResidentAction(
  residentId: string,
): Promise<ResidentMutationResult> {
  const result = await deactivateResident(residentId);
  if (result.ok) revalidateResidentViews(result.residentId);
  return result;
}

export async function deleteResidentAction(
  residentId: string,
): Promise<ResidentMutationResult> {
  const result = await deleteResident(residentId);
  if (result.ok) revalidateResidentViews();
  return result;
}
