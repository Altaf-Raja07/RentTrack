import { cache } from "react";

import { buildDashboardSnapshot } from "@/lib/dashboard-calculations";
import { getDemoRentDataset } from "@/lib/demo-store";
import type { DashboardSnapshot } from "@/types/dashboard";
import type { RentDataset } from "@/types/rent";

/**
 * Centralised dashboard data service.
 *
 * The UI only talks to `getDashboardData()`. Records come from a
 * `DashboardDataSource`, which today reads the clearly labelled demo store
 * (`src/lib/demo-store.ts`), seeded from the fictional records in
 * `src/lib/demo-data.ts`. Resident changes made in the Residents module
 * update that same store, so dashboard counts reflect them immediately.
 * When Supabase is integrated, implement the same interface with database
 * queries and swap `dashboardDataSource` below — the calculations, result
 * shape and dashboard components stay unchanged.
 */

export interface DashboardDataSource {
  /** Stable identifier for logging and future provider selection. */
  readonly id: string;
  fetchRentDataset(): Promise<RentDataset>;
}

/** Local DEMO DATA source backed by the in-memory demo store. */
export const demoDashboardDataSource: DashboardDataSource = {
  id: "demo",
  async fetchRentDataset() {
    return getDemoRentDataset();
  },
};

/** Active data source used by the dashboard service. */
export const dashboardDataSource: DashboardDataSource = demoDashboardDataSource;

export type DashboardDataResult =
  | { status: "ready"; data: DashboardSnapshot }
  | { status: "error"; message: string };

const LOAD_ERROR_MESSAGE =
  "We couldn't load dashboard data right now. Please try again.";

/**
 * Shared within a single render pass so every caller resolves the same
 * records. Records are intentionally not cached across requests, because a
 * real data source can change between requests (or per signed-in user).
 */
const loadRentDataset = cache(
  async (): Promise<RentDataset> => dashboardDataSource.fetchRentDataset(),
);

/**
 * Load the dashboard view model for a requested billing month (`YYYY-MM`).
 * Unknown or missing months fall back to the latest month with rent records.
 * Data-source failures are returned as an error result so sections can show
 * a recoverable error state instead of crashing the whole page.
 */
export const getDashboardData = cache(
  async (month?: string): Promise<DashboardDataResult> => {
    try {
      const dataset = await loadRentDataset();
      return {
        status: "ready",
        data: buildDashboardSnapshot(dataset, { month: month ?? null }),
      };
    } catch (error) {
      console.error("[dashboard] Failed to load dashboard data:", error);
      return { status: "error", message: LOAD_ERROR_MESSAGE };
    }
  },
);
