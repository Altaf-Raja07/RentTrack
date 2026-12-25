import { getBillingMonthEnd } from "@/lib/date";
import type { DemoNotification } from "@/types/notifications";
import type {
  BillingMonth,
  IsoDate,
  Payment,
  PaymentMethod,
  RentDataset,
  RentObligation,
  Resident,
} from "@/types/rent";

/**
 * DEMO DATA ONLY
 * ---------------------------------------------------------------
 * Every record below is fictional sample data used to preview the
 * RentTrack dashboard. Nothing here is connected to real residents,
 * rent or payments. Replace the demo data source in
 * `src/lib/dashboard-service.ts` with a Supabase-backed source once
 * the database layer is integrated.
 *
 * This module stores raw records only (residents, rent obligations
 * and payments). Totals, chart series and statuses are derived by
 * `src/lib/dashboard-calculations.ts` so the same calculations work
 * when real data replaces the demo dataset.
 *
 * Residents are fictional and all amounts are in Indian rupees (₹).
 */

/** Reference "today" for the demo dataset, used to judge due statuses. */
export const DEMO_TODAY: IsoDate = "2026-12-25";

/** Billing months covered by the demo dataset, oldest first. */
export const DEMO_BILLING_MONTHS: readonly BillingMonth[] = [
  "2026-07",
  "2026-08",
  "2026-09",
  "2026-10",
  "2026-11",
  "2026-12",
];

const demoResidents: Resident[] = [
  {
    id: "res-101",
    name: "Rahul Verma",
    roomNumber: "101",
    monthlyRent: 8_500,
    joinedOn: "2025-07-01",
    status: "active",
  },
  {
    id: "res-102",
    name: "Rohan Kulkarni",
    roomNumber: "102",
    monthlyRent: 11_500,
    joinedOn: "2026-09-10",
    status: "active",
  },
  {
    id: "res-103",
    name: "Neha Kapoor",
    roomNumber: "103",
    monthlyRent: 9_500,
    joinedOn: "2026-08-05",
    status: "active",
  },
  {
    id: "res-104",
    name: "Aditya Menon",
    roomNumber: "104",
    monthlyRent: 12_000,
    joinedOn: "2026-10-04",
    status: "active",
  },
  {
    id: "res-105",
    name: "Vikram Singh",
    roomNumber: "105",
    monthlyRent: 8_000,
    joinedOn: "2025-11-01",
    status: "active",
  },
  {
    id: "res-106",
    name: "Shreya Bhatt",
    roomNumber: "106",
    monthlyRent: 9_000,
    joinedOn: "2026-02-01",
    status: "active",
  },
  {
    id: "res-107",
    name: "Kavita Joshi",
    roomNumber: "107",
    monthlyRent: 5_000,
    joinedOn: "2025-05-01",
    status: "active",
  },
  {
    id: "res-108",
    name: "Arjun Mehta",
    roomNumber: "108",
    monthlyRent: 8_500,
    joinedOn: "2025-09-01",
    status: "active",
  },
  {
    id: "res-109",
    name: "Karan Malhotra",
    roomNumber: "109",
    monthlyRent: 15_000,
    joinedOn: "2026-11-09",
    status: "active",
  },
  {
    id: "res-110",
    name: "Pooja Reddy",
    roomNumber: "110",
    monthlyRent: 10_000,
    joinedOn: "2026-03-01",
    status: "active",
  },
  {
    id: "res-201",
    name: "Fatima Khan",
    roomNumber: "201",
    monthlyRent: 6_500,
    joinedOn: "2025-06-01",
    status: "active",
  },
  {
    id: "res-203",
    name: "Rohit Deshmukh",
    roomNumber: "203",
    monthlyRent: 8_000,
    joinedOn: "2025-10-01",
    status: "active",
  },
  {
    id: "res-204",
    name: "Priya Sharma",
    roomNumber: "204",
    monthlyRent: 9_000,
    joinedOn: "2026-01-01",
    status: "active",
  },
  {
    id: "res-205",
    name: "Imran Sheikh",
    roomNumber: "205",
    monthlyRent: 5_000,
    joinedOn: "2025-08-01",
    status: "active",
  },
  {
    id: "res-206",
    name: "Ananya Rao",
    roomNumber: "206",
    monthlyRent: 9_500,
    joinedOn: "2026-08-02",
    status: "active",
  },
  {
    id: "res-301",
    name: "Harish Patel",
    roomNumber: "301",
    monthlyRent: 9_000,
    joinedOn: "2026-04-01",
    status: "active",
  },
  {
    id: "res-302",
    name: "Sneha Iyer",
    roomNumber: "302",
    monthlyRent: 7_500,
    joinedOn: "2025-04-01",
    status: "active",
  },
  {
    id: "res-303",
    name: "Divya Menon",
    roomNumber: "303",
    monthlyRent: 11_000,
    joinedOn: "2026-09-03",
    status: "active",
  },
  {
    id: "res-304",
    name: "Meera Nair",
    roomNumber: "304",
    monthlyRent: 6_000,
    joinedOn: "2025-12-01",
    status: "active",
  },
  {
    id: "res-305",
    name: "Sameer Qureshi",
    roomNumber: "305",
    monthlyRent: 8_000,
    joinedOn: "2026-05-01",
    status: "active",
  },
  {
    id: "res-306",
    name: "Nidhi Agarwal",
    roomNumber: "306",
    monthlyRent: 14_000,
    joinedOn: "2026-11-02",
    status: "active",
  },
  {
    id: "res-307",
    name: "Gaurav Bansal",
    roomNumber: "307",
    monthlyRent: 13_000,
    joinedOn: "2026-10-08",
    status: "active",
  },
  {
    id: "res-308",
    name: "Tanvi Shah",
    roomNumber: "308",
    monthlyRent: 11_500,
    joinedOn: "2026-12-05",
    status: "active",
  },
  {
    id: "res-309",
    name: "Anil Yadav",
    roomNumber: "309",
    monthlyRent: 11_000,
    joinedOn: "2026-12-12",
    status: "active",
  },
];

/**
 * Residents who have not cleared rent for each demo billing month.
 * Everyone else has one settled (paid) payment for that month.
 */
const DEMO_UNPAID_RESIDENT_IDS: Record<BillingMonth, readonly string[]> = {
  "2026-07": ["res-107"], // Kavita Joshi — ₹5,000
  "2026-08": ["res-304"], // Meera Nair — ₹6,000
  "2026-09": ["res-205"], // Imran Sheikh — ₹5,000
  "2026-10": ["res-106"], // Shreya Bhatt — ₹9,000
  "2026-11": ["res-302"], // Sneha Iyer — ₹7,500
  "2026-12": [
    "res-203", // Rohit Deshmukh — ₹8,000
    "res-107", // Kavita Joshi — ₹5,000
    "res-205", // Imran Sheikh — ₹5,000
    "res-105", // Vikram Singh — ₹8,000
    "res-206", // Ananya Rao — ₹9,500
    "res-304", // Meera Nair — ₹6,000
  ],
};

/** Rent is normally due on the 5th; December's unpaid dues are staggered. */
const DEMO_DUE_DATE_OVERRIDES: Record<string, IsoDate> = {
  "obl-2026-12-res-203": "2026-12-22",
  "obl-2026-12-res-107": "2026-12-23",
  "obl-2026-12-res-205": "2026-12-24",
  "obl-2026-12-res-105": "2026-12-28",
  "obl-2026-12-res-206": "2026-12-29",
  "obl-2026-12-res-304": "2026-12-30",
};

interface PaymentOverride {
  paidOn: IsoDate;
  method: PaymentMethod;
}

/** The five most recent cleared payments for December 2026. */
const DEMO_PAYMENT_OVERRIDES: Record<string, PaymentOverride> = {
  "obl-2026-12-res-204": { paidOn: "2026-12-24", method: "UPI" },
  "obl-2026-12-res-101": { paidOn: "2026-12-23", method: "UPI" },
  "obl-2026-12-res-302": { paidOn: "2026-12-23", method: "Bank Transfer" },
  "obl-2026-12-res-108": { paidOn: "2026-12-22", method: "Cash" },
  "obl-2026-12-res-201": { paidOn: "2026-12-21", method: "UPI" },
};

/** Unsettled attempts that should still surface in recent payment activity. */
const DEMO_PAYMENT_ATTEMPTS: readonly Payment[] = [
  {
    id: "pay-20261220-res-206",
    obligationId: "obl-2026-12-res-206",
    residentId: "res-206",
    amount: 9_500,
    method: "UPI",
    status: "pending",
    paidOn: "2026-12-20",
  },
  {
    id: "pay-20261219-res-304",
    obligationId: "obl-2026-12-res-304",
    residentId: "res-304",
    amount: 6_000,
    method: "Bank Transfer",
    status: "failed",
    paidOn: "2026-12-19",
  },
];

const DEMO_METHODS: readonly PaymentMethod[] = ["UPI", "Bank Transfer", "Cash"];

function buildDemoRentDataset(): RentDataset {
  const rentObligations: RentObligation[] = [];
  const payments: Payment[] = [];

  for (const billingMonth of DEMO_BILLING_MONTHS) {
    const monthEnd = getBillingMonthEnd(billingMonth);
    const unpaidResidentIds = new Set(
      DEMO_UNPAID_RESIDENT_IDS[billingMonth] ?? [],
    );
    let generatedPaymentIndex = 0;

    demoResidents.forEach((resident, residentIndex) => {
      // Only residents who had already joined are billed for the month.
      if (resident.joinedOn > monthEnd) return;

      const obligationId = `obl-${billingMonth}-${resident.id}`;
      const dueDate =
        DEMO_DUE_DATE_OVERRIDES[obligationId] ?? `${billingMonth}-05`;

      rentObligations.push({
        id: obligationId,
        residentId: resident.id,
        billingMonth,
        amountDue: resident.monthlyRent,
        dueDate,
      });

      if (unpaidResidentIds.has(resident.id)) return;

      const override = DEMO_PAYMENT_OVERRIDES[obligationId];
      let paidOn: IsoDate;
      let method: PaymentMethod;

      if (override) {
        paidOn = override.paidOn;
        method = override.method;
      } else {
        const day = String(1 + (generatedPaymentIndex % 4)).padStart(2, "0");
        paidOn = `${billingMonth}-${day}`;
        method =
          DEMO_METHODS[
            (generatedPaymentIndex + residentIndex) % DEMO_METHODS.length
          ];
        generatedPaymentIndex += 1;
      }

      payments.push({
        id: `pay-${paidOn.replaceAll("-", "")}-${resident.id}`,
        obligationId,
        residentId: resident.id,
        amount: resident.monthlyRent,
        method,
        status: "paid",
        paidOn,
      });
    });
  }

  payments.push(...DEMO_PAYMENT_ATTEMPTS);

  return {
    isDemo: true,
    asOfDate: DEMO_TODAY,
    residents: demoResidents,
    rentObligations,
    payments,
  };
}

/** Raw demo records consumed by the dashboard data service. */
export const demoRentDataset: RentDataset = buildDemoRentDataset();

/** Sample alerts shown in the header notifications popover (demo only). */
export const demoNotifications: DemoNotification[] = [
  {
    id: "demo-note-1",
    title: "Rent overdue",
    description: "Rohit Deshmukh (Room 203) is 3 days overdue on ₹8,000.",
    timeLabel: "2 hours ago",
    tone: "danger",
  },
  {
    id: "demo-note-2",
    title: "Payment received",
    description: "Priya Sharma paid ₹9,000 via UPI.",
    timeLabel: "5 hours ago",
    tone: "success",
  },
  {
    id: "demo-note-3",
    title: "Rent due soon",
    description: "Vikram Singh's ₹8,000 rent is due in 3 days.",
    timeLabel: "1 day ago",
    tone: "warning",
  },
];
