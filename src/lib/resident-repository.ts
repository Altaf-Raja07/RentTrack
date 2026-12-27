import { getDemoRentDataset, mutateDemoRentDataset } from "@/lib/demo-store";
import type { RentDataset, Resident } from "@/types/rent";

/**
 * Storage boundary for resident records.
 *
 * The resident service owns validation and business rules; this repository
 * only reads and writes records. Today's implementation is the in-memory demo
 * store that also backs the dashboard data source, so both views always agree.
 * A future Supabase repository implements this same interface with database
 * queries — the service and UI stay unchanged.
 */
export interface ResidentRepository {
  /** Stable identifier for logging and future provider selection. */
  readonly id: string;
  /** Full snapshot of residents, rent obligations and payments. */
  fetchDataset(): Promise<RentDataset>;
  /** Insert a new resident or replace an existing one (matched by id). */
  saveResident(resident: Resident, options: { create: boolean }): Promise<void>;
  /** Permanently remove a resident record. Never touches rent or payments. */
  deleteResident(residentId: string): Promise<void>;
}

/** DEMO DATA repository backed by the shared, in-memory demo store. */
export const demoResidentRepository: ResidentRepository = {
  id: "demo",

  async fetchDataset() {
    return getDemoRentDataset();
  },

  async saveResident(resident, { create }) {
    mutateDemoRentDataset((dataset) => {
      const index = dataset.residents.findIndex(
        (item) => item.id === resident.id,
      );

      if (create) {
        if (index !== -1) {
          throw new Error(`Resident "${resident.id}" already exists`);
        }
        dataset.residents.push(resident);
        return;
      }

      if (index === -1) {
        throw new Error(`Resident "${resident.id}" does not exist`);
      }
      dataset.residents[index] = resident;
    });
  },

  async deleteResident(residentId) {
    mutateDemoRentDataset((dataset) => {
      const index = dataset.residents.findIndex(
        (item) => item.id === residentId,
      );
      if (index === -1) {
        throw new Error(`Resident "${residentId}" does not exist`);
      }
      dataset.residents.splice(index, 1);
    });
  },
};

/** Active resident repository used by the resident service. */
export const residentRepository: ResidentRepository = demoResidentRepository;
