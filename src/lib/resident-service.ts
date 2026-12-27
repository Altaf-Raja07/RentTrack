import {
  buildResidentDetailSnapshot,
  buildResidentsListSnapshot,
  residentHasFinancialRecords,
  type ResidentsListQuery,
} from "@/lib/resident-calculations";
import { residentRepository } from "@/lib/resident-repository";
import {
  sanitizeResidentFormValues,
  validateResidentFormValues,
  type ResidentValidatedInput,
} from "@/lib/resident-validation";
import {
  DEFAULT_RESIDENTS_SORT,
  isResidentStatusFilter,
  isResidentsSortKey,
} from "@/lib/residents-url";
import { firstSearchParamValue, type SearchParamsRecord } from "@/lib/search-params";
import type {
  ResidentDetailSnapshot,
  ResidentFieldErrors,
  ResidentMutationResult,
  ResidentsListSnapshot,
  ResidentStatusFilter,
} from "@/types/residents";
import type { RentDataset, Resident } from "@/types/rent";

/**
 * Resident service — the only entry point UI components and server actions
 * use for resident reads and writes.
 *
 * Reads build view models from the active repository (the in-memory demo
 * store today). Writes validate untrusted input, enforce business rules
 * (unique active room, preserved rent/payment history, safe deletion) and
 * never modify rent obligations or payments.
 */

export const RESIDENTS_LIST_ERROR_MESSAGE =
  "We couldn't load residents right now. Please try again.";
export const RESIDENT_DETAIL_ERROR_MESSAGE =
  "We couldn't load this resident's details right now. Please try again.";
const RESIDENT_SAVE_ERROR_MESSAGE =
  "Something went wrong while saving this resident. Please try again.";

const RESIDENT_NOT_FOUND_MESSAGE =
  "This resident no longer exists. Refresh the page and try again.";

const QUERY_MAX_LENGTH = 80;

export type ResidentsListResult =
  | { status: "ready"; data: ResidentsListSnapshot }
  | { status: "error"; message: string };

export type ResidentDetailResult =
  | { status: "ready"; data: ResidentDetailSnapshot }
  | { status: "not-found" }
  | { status: "error"; message: string };

/** Read list controls from URL search params, ignoring unknown values. */
export function parseResidentsListQuery(
  params: SearchParamsRecord,
): ResidentsListQuery {
  const rawQuery = firstSearchParamValue(params.q) ?? "";
  const query = rawQuery.trim().slice(0, QUERY_MAX_LENGTH);

  const rawStatus = firstSearchParamValue(params.status);
  const status: ResidentStatusFilter = isResidentStatusFilter(rawStatus)
    ? rawStatus
    : "all";

  const rawSort = firstSearchParamValue(params.sort);
  const sort = isResidentsSortKey(rawSort) ? rawSort : DEFAULT_RESIDENTS_SORT;

  const rawPage = firstSearchParamValue(params.page);
  const parsedPage = rawPage && /^\d+$/.test(rawPage) ? Number(rawPage) : 1;
  const page =
    Number.isSafeInteger(parsedPage) && parsedPage > 0 ? parsedPage : 1;

  return { query, status, sort, page };
}

/** Load the residents list page for the given URL-driven controls. */
export async function getResidentsListData(
  query: ResidentsListQuery,
): Promise<ResidentsListResult> {
  try {
    const dataset = await residentRepository.fetchDataset();
    return {
      status: "ready",
      data: buildResidentsListSnapshot(dataset, query),
    };
  } catch (error) {
    console.error("[residents] Failed to load residents:", error);
    return { status: "error", message: RESIDENTS_LIST_ERROR_MESSAGE };
  }
}

/** Load one resident's profile and derived rent/payment history. */
export async function getResidentDetailData(
  residentId: string,
): Promise<ResidentDetailResult> {
  try {
    const dataset = await residentRepository.fetchDataset();
    const snapshot = buildResidentDetailSnapshot(dataset, residentId);
    if (!snapshot) return { status: "not-found" };
    return { status: "ready", data: snapshot };
  } catch (error) {
    console.error("[residents] Failed to load resident details:", error);
    return { status: "error", message: RESIDENT_DETAIL_ERROR_MESSAGE };
  }
}

function normalizeRoom(roomNumber: string): string {
  return roomNumber.trim().toLowerCase();
}

/** Another active resident already occupying `roomNumber`, if any. */
function findActiveRoomConflict(
  residents: readonly Resident[],
  roomNumber: string,
  ignoreResidentId?: string,
): Resident | undefined {
  const target = normalizeRoom(roomNumber);
  return residents.find(
    (resident) =>
      resident.id !== ignoreResidentId &&
      resident.status === "active" &&
      normalizeRoom(resident.roomNumber) === target,
  );
}

function roomConflictResult(
  roomNumber: string,
  occupantName: string,
): ResidentMutationResult {
  const message = `Room ${roomNumber} is already occupied by ${occupantName}. Choose a different room, or deactivate the current resident first.`;
  return {
    ok: false,
    code: "room-conflict",
    message,
    fieldErrors: { roomNumber: message },
  };
}

function validationFailure(fieldErrors: ResidentFieldErrors): ResidentMutationResult {
  return {
    ok: false,
    code: "validation",
    message: "Please fix the highlighted fields and try again.",
    fieldErrors,
  };
}

export function residentNotFoundResult(): ResidentMutationResult {
  return { ok: false, code: "not-found", message: RESIDENT_NOT_FOUND_MESSAGE };
}

function buildResidentRecord(
  input: ResidentValidatedInput,
  overrides: Pick<Resident, "id" | "status" | "movedOutOn" | "createdAt" | "updatedAt">,
): Resident {
  return {
    id: overrides.id,
    name: input.name,
    phone: input.phone,
    email: input.email,
    roomNumber: input.roomNumber,
    monthlyRent: input.monthlyRent,
    securityDeposit: input.securityDeposit,
    joinedOn: input.joinedOn,
    movedOutOn: overrides.movedOutOn,
    status: overrides.status,
    emergencyContact: input.emergencyContact,
    createdAt: overrides.createdAt,
    updatedAt: overrides.updatedAt,
  };
}

/**
 * Add a resident as a new active record. Rent obligations are not created
 * here — billing is handled by the rent module — so dashboard rent totals
 * stay unchanged while resident counts update.
 */
export async function createResident(
  rawValues: unknown,
): Promise<ResidentMutationResult> {
  try {
    const dataset = await residentRepository.fetchDataset();
    const validation = validateResidentFormValues(
      sanitizeResidentFormValues(rawValues),
      { asOfDate: dataset.asOfDate },
    );
    if (!validation.ok) return validationFailure(validation.fieldErrors);

    const conflict = findActiveRoomConflict(
      dataset.residents,
      validation.data.roomNumber,
    );
    if (conflict) {
      return roomConflictResult(validation.data.roomNumber, conflict.name);
    }

    const now = new Date().toISOString();
    const resident = buildResidentRecord(validation.data, {
      id: `res-${crypto.randomUUID()}`,
      status: "active",
      movedOutOn: null,
      createdAt: now,
      updatedAt: now,
    });

    await residentRepository.saveResident(resident, { create: true });

    return {
      ok: true,
      residentId: resident.id,
      name: resident.name,
      roomNumber: resident.roomNumber,
    };
  } catch (error) {
    console.error("[residents] Failed to create resident:", error);
    return { ok: false, code: "unexpected", message: RESIDENT_SAVE_ERROR_MESSAGE };
  }
}

/**
 * Update a resident's profile details. Status, move-out date, creation time,
 * id and every rent obligation/payment record are preserved as-is; only the
 * profile fields (and `updatedAt`) change.
 */
export async function updateResident(
  residentId: unknown,
  rawValues: unknown,
): Promise<ResidentMutationResult> {
  try {
    if (typeof residentId !== "string" || !residentId) {
      return residentNotFoundResult();
    }

    const dataset = await residentRepository.fetchDataset();
    const existing = dataset.residents.find(
      (resident) => resident.id === residentId,
    );
    if (!existing) return residentNotFoundResult();

    const validation = validateResidentFormValues(
      sanitizeResidentFormValues(rawValues),
      { asOfDate: dataset.asOfDate },
    );
    if (!validation.ok) return validationFailure(validation.fieldErrors);

    if (existing.status === "active") {
      const conflict = findActiveRoomConflict(
        dataset.residents,
        validation.data.roomNumber,
        existing.id,
      );
      if (conflict) {
        return roomConflictResult(validation.data.roomNumber, conflict.name);
      }
    }

    const updated = buildResidentRecord(validation.data, {
      id: existing.id,
      status: existing.status,
      movedOutOn: existing.movedOutOn ?? null,
      createdAt: existing.createdAt,
      updatedAt: new Date().toISOString(),
    });

    await residentRepository.saveResident(updated, { create: false });

    return {
      ok: true,
      residentId: updated.id,
      name: updated.name,
      roomNumber: updated.roomNumber,
    };
  } catch (error) {
    console.error("[residents] Failed to update resident:", error);
    return { ok: false, code: "unexpected", message: RESIDENT_SAVE_ERROR_MESSAGE };
  }
}

/**
 * Mark a resident as moved out as of the dataset's reference date.
 * The record stays in place so every historical obligation and payment
 * remains attached and auditable; only occupancy fields change.
 */
export async function deactivateResident(
  residentId: unknown,
): Promise<ResidentMutationResult> {
  try {
    if (typeof residentId !== "string" || !residentId) {
      return residentNotFoundResult();
    }

    const dataset = await residentRepository.fetchDataset();
    const existing = dataset.residents.find(
      (resident) => resident.id === residentId,
    );
    if (!existing) return residentNotFoundResult();

    if (existing.status === "inactive") {
      return {
        ok: false,
        code: "already-inactive",
        message: `${existing.name} is already marked as inactive.`,
      };
    }

    const updated: Resident = {
      ...existing,
      status: "inactive",
      movedOutOn: dataset.asOfDate,
      updatedAt: new Date().toISOString(),
    };

    await residentRepository.saveResident(updated, { create: false });

    return {
      ok: true,
      residentId: updated.id,
      name: updated.name,
      roomNumber: updated.roomNumber,
    };
  } catch (error) {
    console.error("[residents] Failed to deactivate resident:", error);
    return {
      ok: false,
      code: "unexpected",
      message:
        "Something went wrong while deactivating this resident. Please try again.",
    };
  }
}

/** True when the resident has at least one rent obligation or payment. */
export function residentHasHistory(
  dataset: RentDataset,
  residentId: string,
): boolean {
  return residentHasFinancialRecords(dataset, residentId);
}

/**
 * Permanently delete a resident record. Refused whenever any rent obligation
 * or payment references the resident — historical financial records are
 * never deleted silently or cascaded. Those residents should be deactivated.
 */
export async function deleteResident(
  residentId: unknown,
): Promise<ResidentMutationResult> {
  try {
    if (typeof residentId !== "string" || !residentId) {
      return residentNotFoundResult();
    }

    const dataset = await residentRepository.fetchDataset();
    const existing = dataset.residents.find(
      (resident) => resident.id === residentId,
    );
    if (!existing) return residentNotFoundResult();

    if (residentHasFinancialRecords(dataset, existing.id)) {
      return {
        ok: false,
        code: "has-financial-records",
        message: `${existing.name} has rent or payment history, so their record can't be deleted. Deactivate them instead to keep those records.`,
      };
    }

    await residentRepository.deleteResident(existing.id);

    return {
      ok: true,
      residentId: existing.id,
      name: existing.name,
      roomNumber: existing.roomNumber,
    };
  } catch (error) {
    console.error("[residents] Failed to delete resident:", error);
    return {
      ok: false,
      code: "unexpected",
      message:
        "Something went wrong while deleting this resident. Please try again.",
    };
  }
}
