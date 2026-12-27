import { mutateDemoRentDataset, getDemoRentDataset } from "@/lib/demo-store";
import { isWholeRupeeAmount } from "@/lib/money";
import { sumPaidByObligation } from "@/lib/rent-ledger";
import type { Payment, RentDataset, RentObligation } from "@/types/rent";

/**
 * Storage boundary for rent obligations and payments.
 *
 * The payment service owns validation and business rules; this repository
 * only reads and writes records. Today's implementation mutates the shared
 * in-memory demo store so the dashboard, residents and payments pages always
 * read the same records. A future Supabase repository implements this same
 * interface with database queries (and unique constraints).
 *
 * The demo implementation still enforces core integrity guards (no duplicate
 * resident/month bill, no payment without an existing obligation, no payment
 * above the outstanding balance) so a bug can never corrupt stored records.
 */
export interface RentRepository {
  /** Stable identifier for logging and future provider selection. */
  readonly id: string;
  /** Full snapshot of residents, rent obligations and payments. */
  fetchDataset(): Promise<RentDataset>;
  /** Append newly generated obligations. Throws on any duplicate bill. */
  addRentObligations(obligations: readonly RentObligation[]): Promise<void>;
  /** Append one payment attempt. Throws on missing obligation/overpayment. */
  addPayment(payment: Payment): Promise<void>;
}

function obligationKey(residentId: string, billingMonth: string): string {
  return `${residentId}::${billingMonth}`;
}

/** DEMO DATA repository backed by the shared, in-memory demo store. */
export const demoRentRepository: RentRepository = {
  id: "demo",

  async fetchDataset() {
    return getDemoRentDataset();
  },

  async addRentObligations(obligations) {
    if (obligations.length === 0) return;

    mutateDemoRentDataset((dataset) => {
      const existingIds = new Set(
        dataset.rentObligations.map((obligation) => obligation.id),
      );
      const existingKeys = new Set(
        dataset.rentObligations.map((obligation) =>
          obligationKey(obligation.residentId, obligation.billingMonth),
        ),
      );
      const residentIds = new Set(
        dataset.residents.map((resident) => resident.id),
      );
      const incomingKeys = new Set<string>();

      for (const obligation of obligations) {
        const key = obligationKey(
          obligation.residentId,
          obligation.billingMonth,
        );
        if (!residentIds.has(obligation.residentId)) {
          throw new Error(
            `Resident "${obligation.residentId}" does not exist for obligation "${obligation.id}"`,
          );
        }
        if (
          existingIds.has(obligation.id) ||
          existingKeys.has(key) ||
          incomingKeys.has(key)
        ) {
          throw new Error(
            `Duplicate rent obligation for ${obligation.residentId} in ${obligation.billingMonth}`,
          );
        }
        if (!isWholeRupeeAmount(obligation.amountDue) || obligation.amountDue < 1) {
          throw new Error(
            `Invalid rent amount for obligation "${obligation.id}"`,
          );
        }
        incomingKeys.add(key);
      }

      dataset.rentObligations.push(
        ...obligations.map((obligation) => ({ ...obligation })),
      );
    });
  },

  async addPayment(payment) {
    if (!isWholeRupeeAmount(payment.amount) || payment.amount < 1) {
      throw new Error("Payment amount must be a positive whole rupee amount");
    }

    mutateDemoRentDataset((dataset) => {
      if (dataset.payments.some((item) => item.id === payment.id)) {
        throw new Error(`Payment "${payment.id}" already exists`);
      }

      const obligation = dataset.rentObligations.find(
        (item) => item.id === payment.obligationId,
      );
      if (!obligation) {
        throw new Error(
          `Rent obligation "${payment.obligationId}" does not exist`,
        );
      }
      if (obligation.residentId !== payment.residentId) {
        throw new Error(
          `Payment resident "${payment.residentId}" does not match obligation "${obligation.id}"`,
        );
      }

      const paid = sumPaidByObligation(dataset.payments).get(obligation.id) ?? 0;
      const outstanding = Math.max(0, obligation.amountDue - Math.min(obligation.amountDue, paid));
      if (payment.amount > outstanding) {
        throw new Error(
          `Payment exceeds the outstanding balance for "${obligation.id}"`,
        );
      }

      dataset.payments.push({ ...payment });
    });
  },
};

/** Active rent repository used by the payment service. */
export const rentRepository: RentRepository = demoRentRepository;
