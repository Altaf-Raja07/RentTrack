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

/**
 * Fictional demo residents. Profile fields are made up and phone numbers
 * are for illustration only — never dial or message them.
 */
const demoResidents: Resident[] = [
  {
    id: "res-101",
    name: "Rahul Verma",
    phone: "+919820041011",
    email: "rahul.verma@example.com",
    roomNumber: "101",
    monthlyRent: 8_500,
    securityDeposit: 8_500,
    joinedOn: "2025-07-01",
    status: "active",
    emergencyContact: { name: "Suresh Verma", phone: "+919820042011" },
    createdAt: "2025-07-01T03:30:00.000Z",
    updatedAt: "2025-07-01T03:30:00.000Z",
  },
  {
    id: "res-102",
    name: "Rohan Kulkarni",
    phone: "+919820041022",
    email: "rohan.kulkarni@example.com",
    roomNumber: "102",
    monthlyRent: 11_500,
    securityDeposit: 11_500,
    joinedOn: "2026-09-10",
    status: "active",
    emergencyContact: { name: "Anjali Kulkarni", phone: "+919820042022" },
    createdAt: "2026-09-10T03:30:00.000Z",
    updatedAt: "2026-09-10T03:30:00.000Z",
  },
  {
    id: "res-103",
    name: "Neha Kapoor",
    phone: "+919820041033",
    email: "neha.kapoor@example.com",
    roomNumber: "103",
    monthlyRent: 9_500,
    securityDeposit: 9_500,
    joinedOn: "2026-08-05",
    status: "active",
    emergencyContact: { name: "Rakesh Kapoor", phone: "+919820042033" },
    createdAt: "2026-08-05T03:30:00.000Z",
    updatedAt: "2026-08-05T03:30:00.000Z",
  },
  {
    id: "res-104",
    name: "Aditya Menon",
    phone: "+919820041044",
    email: "aditya.menon@example.com",
    roomNumber: "104",
    monthlyRent: 12_000,
    securityDeposit: 12_000,
    joinedOn: "2026-10-04",
    status: "active",
    emergencyContact: { name: "Lakshmi Menon", phone: "+919820042044" },
    createdAt: "2026-10-04T03:30:00.000Z",
    updatedAt: "2026-10-04T03:30:00.000Z",
  },
  {
    id: "res-105",
    name: "Vikram Singh",
    phone: "+919820041055",
    email: null,
    roomNumber: "105",
    monthlyRent: 8_000,
    securityDeposit: 8_000,
    joinedOn: "2025-11-01",
    status: "active",
    emergencyContact: { name: "Sunita Singh", phone: "+919820042055" },
    createdAt: "2025-11-01T03:30:00.000Z",
    updatedAt: "2025-11-01T03:30:00.000Z",
  },
  {
    id: "res-106",
    name: "Shreya Bhatt",
    phone: "+919820041066",
    email: "shreya.bhatt@example.com",
    roomNumber: "106",
    monthlyRent: 9_000,
    securityDeposit: 9_000,
    joinedOn: "2026-02-01",
    status: "active",
    emergencyContact: { name: "Mahesh Bhatt", phone: "+919820042066" },
    createdAt: "2026-02-01T03:30:00.000Z",
    updatedAt: "2026-02-01T03:30:00.000Z",
  },
  {
    id: "res-107",
    name: "Kavita Joshi",
    phone: "+919820041077",
    email: null,
    roomNumber: "107",
    monthlyRent: 5_000,
    securityDeposit: 5_000,
    joinedOn: "2025-05-01",
    status: "active",
    emergencyContact: { name: "Prakash Joshi", phone: "+919820042077" },
    createdAt: "2025-05-01T03:30:00.000Z",
    updatedAt: "2025-05-01T03:30:00.000Z",
  },
  {
    id: "res-108",
    name: "Arjun Mehta",
    phone: "+919820041088",
    email: "arjun.mehta@example.com",
    roomNumber: "108",
    monthlyRent: 8_500,
    securityDeposit: 8_500,
    joinedOn: "2025-09-01",
    status: "active",
    emergencyContact: { name: "Neelam Mehta", phone: "+919820042088" },
    createdAt: "2025-09-01T03:30:00.000Z",
    updatedAt: "2025-09-01T03:30:00.000Z",
  },
  {
    id: "res-109",
    name: "Karan Malhotra",
    phone: "+919820041099",
    email: "karan.malhotra@example.com",
    roomNumber: "109",
    monthlyRent: 15_000,
    securityDeposit: 15_000,
    joinedOn: "2026-11-09",
    status: "active",
    emergencyContact: null,
    createdAt: "2026-11-09T03:30:00.000Z",
    updatedAt: "2026-11-09T03:30:00.000Z",
  },
  {
    id: "res-110",
    name: "Pooja Reddy",
    phone: "+919820041100",
    email: "pooja.reddy@example.com",
    roomNumber: "110",
    monthlyRent: 10_000,
    securityDeposit: 10_000,
    joinedOn: "2026-03-01",
    status: "active",
    emergencyContact: { name: "Srinivas Reddy", phone: "+919820042100" },
    createdAt: "2026-03-01T03:30:00.000Z",
    updatedAt: "2026-03-01T03:30:00.000Z",
  },
  {
    id: "res-201",
    name: "Fatima Khan",
    phone: "+919845062011",
    email: "fatima.khan@example.com",
    roomNumber: "201",
    monthlyRent: 6_500,
    securityDeposit: 6_500,
    joinedOn: "2025-06-01",
    status: "active",
    emergencyContact: { name: "Yusuf Khan", phone: "+919845063011" },
    createdAt: "2025-06-01T03:30:00.000Z",
    updatedAt: "2025-06-01T03:30:00.000Z",
  },
  {
    id: "res-203",
    name: "Rohit Deshmukh",
    phone: "+919845062033",
    email: "rohit.deshmukh@example.com",
    roomNumber: "203",
    monthlyRent: 8_000,
    securityDeposit: 8_000,
    joinedOn: "2025-10-01",
    status: "active",
    emergencyContact: { name: "Vaishali Deshmukh", phone: "+919845063033" },
    createdAt: "2025-10-01T03:30:00.000Z",
    updatedAt: "2025-10-01T03:30:00.000Z",
  },
  {
    id: "res-204",
    name: "Priya Sharma",
    phone: "+919845062044",
    email: "priya.sharma@example.com",
    roomNumber: "204",
    monthlyRent: 9_000,
    securityDeposit: 9_000,
    joinedOn: "2026-01-01",
    status: "active",
    emergencyContact: { name: "Rajesh Sharma", phone: "+919845063044" },
    createdAt: "2026-01-01T03:30:00.000Z",
    updatedAt: "2026-01-01T03:30:00.000Z",
  },
  {
    id: "res-205",
    name: "Imran Sheikh",
    phone: "+919845062055",
    email: null,
    roomNumber: "205",
    monthlyRent: 5_000,
    securityDeposit: 5_000,
    joinedOn: "2025-08-01",
    status: "active",
    emergencyContact: null,
    createdAt: "2025-08-01T03:30:00.000Z",
    updatedAt: "2025-08-01T03:30:00.000Z",
  },
  {
    id: "res-206",
    name: "Ananya Rao",
    phone: "+919845062066",
    email: "ananya.rao@example.com",
    roomNumber: "206",
    monthlyRent: 9_500,
    securityDeposit: 9_500,
    joinedOn: "2026-08-02",
    status: "active",
    emergencyContact: { name: "Padma Rao", phone: "+919845063066" },
    createdAt: "2026-08-02T03:30:00.000Z",
    updatedAt: "2026-08-02T03:30:00.000Z",
  },
  {
    id: "res-301",
    name: "Harish Patel",
    phone: "+919902073011",
    email: "harish.patel@example.com",
    roomNumber: "301",
    monthlyRent: 9_000,
    securityDeposit: 9_000,
    joinedOn: "2026-04-01",
    status: "active",
    emergencyContact: { name: "Bhavna Patel", phone: "+919902074011" },
    createdAt: "2026-04-01T03:30:00.000Z",
    updatedAt: "2026-04-01T03:30:00.000Z",
  },
  {
    id: "res-302",
    name: "Sneha Iyer",
    phone: "+919902073022",
    email: "sneha.iyer@example.com",
    roomNumber: "302",
    monthlyRent: 7_500,
    securityDeposit: 7_500,
    joinedOn: "2025-04-01",
    status: "active",
    emergencyContact: { name: "Ramesh Iyer", phone: "+919902074022" },
    createdAt: "2025-04-01T03:30:00.000Z",
    updatedAt: "2025-04-01T03:30:00.000Z",
  },
  {
    id: "res-303",
    name: "Divya Menon",
    phone: "+919902073033",
    email: "divya.menon@example.com",
    roomNumber: "303",
    monthlyRent: 11_000,
    securityDeposit: 11_000,
    joinedOn: "2026-09-03",
    status: "active",
    emergencyContact: null,
    createdAt: "2026-09-03T03:30:00.000Z",
    updatedAt: "2026-09-03T03:30:00.000Z",
  },
  {
    id: "res-304",
    name: "Meera Nair",
    phone: "+919902073044",
    email: null,
    roomNumber: "304",
    monthlyRent: 6_000,
    securityDeposit: 6_000,
    joinedOn: "2025-12-01",
    status: "active",
    emergencyContact: { name: "Krishnan Nair", phone: "+919902074044" },
    createdAt: "2025-12-01T03:30:00.000Z",
    updatedAt: "2025-12-01T03:30:00.000Z",
  },
  {
    id: "res-305",
    name: "Sameer Qureshi",
    phone: "+919902073055",
    email: "sameer.qureshi@example.com",
    roomNumber: "305",
    monthlyRent: 8_000,
    securityDeposit: 8_000,
    joinedOn: "2026-05-01",
    status: "active",
    emergencyContact: { name: "Ayesha Qureshi", phone: "+919902074055" },
    createdAt: "2026-05-01T03:30:00.000Z",
    updatedAt: "2026-05-01T03:30:00.000Z",
  },
  {
    id: "res-306",
    name: "Nidhi Agarwal",
    phone: "+919902073066",
    email: "nidhi.agarwal@example.com",
    roomNumber: "306",
    monthlyRent: 14_000,
    securityDeposit: 14_000,
    joinedOn: "2026-11-02",
    status: "active",
    emergencyContact: { name: "Alok Agarwal", phone: "+919902074066" },
    createdAt: "2026-11-02T03:30:00.000Z",
    updatedAt: "2026-11-02T03:30:00.000Z",
  },
  {
    id: "res-307",
    name: "Gaurav Bansal",
    phone: "+919902073077",
    email: "gaurav.bansal@example.com",
    roomNumber: "307",
    monthlyRent: 13_000,
    securityDeposit: 13_000,
    joinedOn: "2026-10-08",
    status: "active",
    emergencyContact: { name: "Rekha Bansal", phone: "+919902074077" },
    createdAt: "2026-10-08T03:30:00.000Z",
    updatedAt: "2026-10-08T03:30:00.000Z",
  },
  {
    id: "res-308",
    name: "Tanvi Shah",
    phone: "+919902073088",
    email: "tanvi.shah@example.com",
    roomNumber: "308",
    monthlyRent: 11_500,
    securityDeposit: 11_500,
    joinedOn: "2026-12-05",
    status: "active",
    emergencyContact: { name: "Hitesh Shah", phone: "+919902074088" },
    createdAt: "2026-12-05T03:30:00.000Z",
    updatedAt: "2026-12-05T03:30:00.000Z",
  },
  {
    id: "res-309",
    name: "Anil Yadav",
    phone: "+919902073099",
    email: "anil.yadav@example.com",
    roomNumber: "309",
    monthlyRent: 11_000,
    securityDeposit: 11_000,
    joinedOn: "2026-12-12",
    status: "active",
    emergencyContact: null,
    createdAt: "2026-12-12T03:30:00.000Z",
    updatedAt: "2026-12-12T03:30:00.000Z",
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
    transactionRef: "UPI20261220950066",
    notes: "Initiated from the resident's bank app; awaiting settlement.",
    createdAt: "2026-12-20T10:15:00.000Z",
  },
  {
    id: "pay-20261219-res-304",
    obligationId: "obl-2026-12-res-304",
    residentId: "res-304",
    amount: 6_000,
    method: "Bank Transfer",
    status: "failed",
    paidOn: "2026-12-19",
    transactionRef: "NEFT20261219600044",
    notes: "Bank declined the transfer; no money was received.",
    createdAt: "2026-12-19T09:40:00.000Z",
  },
];

function demoReferenceFor(
  method: PaymentMethod,
  billingMonth: BillingMonth,
  residentId: string,
): string | null {
  if (method === "Cash") return null;
  const monthPart = billingMonth.replace("-", "");
  const residentPart = residentId.replace("res-", "");
  return method === "UPI"
    ? `UTR${monthPart}${residentPart}`
    : `NEFT${monthPart}${residentPart}`;
}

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
        createdAt: `${billingMonth}-01T04:00:00.000Z`,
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
        const generatedPaidOn = `${billingMonth}-${day}`;
        // Nobody can pay rent before the day they joined.
        paidOn =
          generatedPaidOn < resident.joinedOn
            ? resident.joinedOn
            : generatedPaidOn;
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
        transactionRef: demoReferenceFor(method, billingMonth, resident.id),
        notes: null,
        createdAt: `${paidOn}T06:30:00.000Z`,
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
