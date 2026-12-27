import { demoRentDataset } from "@/lib/demo-data";
import type { EmergencyContact, RentDataset, Resident } from "@/types/rent";

/**
 * DEMO MODE ONLY — in-process, in-memory demo store.
 *
 * Holds one mutable copy of the clearly labelled demo dataset so resident
 * edits, deactivations and deletions are reflected on the dashboard during a
 * preview session. It is NOT a database:
 *
 * - state lives only in the memory of a single running Next.js server,
 * - every fresh server start (or deploy) resets to `demoRentDataset`,
 * - nothing is shared between browsers, devices or server instances.
 *
 * `globalThis` keeps one instance even when the dev server reloads modules.
 * Replacing this with a real database (for example Supabase) means
 * implementing the same repository interface; no component changes.
 */

interface DemoStoreGlobal {
  __renttrackDemoStore?: RentDataset;
}

const demoStoreGlobal = globalThis as typeof globalThis & DemoStoreGlobal;

function cloneEmergencyContact(
  contact: EmergencyContact | null | undefined,
): EmergencyContact | null {
  return contact ? { ...contact } : null;
}

function cloneResident(resident: Resident): Resident {
  return {
    ...resident,
    emergencyContact: cloneEmergencyContact(resident.emergencyContact),
  };
}

function cloneDataset(dataset: RentDataset): RentDataset {
  return {
    isDemo: dataset.isDemo,
    asOfDate: dataset.asOfDate,
    residents: dataset.residents.map(cloneResident),
    rentObligations: dataset.rentObligations.map((obligation) => ({
      ...obligation,
    })),
    payments: dataset.payments.map((payment) => ({ ...payment })),
  };
}

function getStoreDataset(): RentDataset {
  if (!demoStoreGlobal.__renttrackDemoStore) {
    demoStoreGlobal.__renttrackDemoStore = cloneDataset(demoRentDataset);
  }
  return demoStoreGlobal.__renttrackDemoStore;
}

/**
 * A detached copy of the current demo dataset. Callers can read it freely
 * without being able to mutate the store by accident.
 */
export function getDemoRentDataset(): RentDataset {
  return cloneDataset(getStoreDataset());
}

/**
 * Clone the stored records, apply `mutator` to the draft, and commit the
 * draft only when the mutator finishes without throwing.
 */
export function mutateDemoRentDataset<T>(
  mutator: (draft: RentDataset) => T,
): T {
  const draft = cloneDataset(getStoreDataset());
  const result = mutator(draft);
  demoStoreGlobal.__renttrackDemoStore = draft;
  return result;
}
