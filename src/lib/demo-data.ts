import type { DemoDashboardData } from "@/types/dashboard";

/**
 * DEMO DATA ONLY
 * ---------------------------------------------------------------
 * Every figure below is sample data used to preview the RentTrack
 * dashboard UI. None of it is connected to real residents, rent or
 * payments. Replace this module with real data access (Supabase)
 * once the database layer is integrated.
 *
 * Residents are fictional and all amounts are in Indian rupees (₹).
 */
export const demoDashboard: DemoDashboardData = {
  stats: {
    totalResidents: 24,
    newResidentsThisMonth: 2,
    rentBilled: 226_000,
    rentCollected: 184_500,
    rentPending: 41_500,
    residentsPending: 6,
    overdueAmount: 18_000,
    overdueCount: 3,
  },

  monthlyCollection: [
    { month: "Jul", collected: 162_000, pending: 4_000 },
    { month: "Aug", collected: 171_000, pending: 6_000 },
    { month: "Sep", collected: 178_500, pending: 3_500 },
    { month: "Oct", collected: 190_000, pending: 9_000 },
    { month: "Nov", collected: 216_000, pending: 7_500 },
    { month: "Dec", collected: 184_500, pending: 41_500 },
  ],

  recentPayments: [
    {
      id: "demo-pay-1001",
      residentName: "Priya Sharma",
      roomNumber: "204",
      amount: 9_000,
      method: "UPI",
      paidOnLabel: "24 Dec 2026",
      status: "Paid",
    },
    {
      id: "demo-pay-1002",
      residentName: "Rahul Verma",
      roomNumber: "101",
      amount: 8_500,
      method: "UPI",
      paidOnLabel: "23 Dec 2026",
      status: "Paid",
    },
    {
      id: "demo-pay-1003",
      residentName: "Sneha Iyer",
      roomNumber: "302",
      amount: 7_500,
      method: "Bank Transfer",
      paidOnLabel: "23 Dec 2026",
      status: "Paid",
    },
    {
      id: "demo-pay-1004",
      residentName: "Arjun Mehta",
      roomNumber: "108",
      amount: 8_500,
      method: "Cash",
      paidOnLabel: "22 Dec 2026",
      status: "Paid",
    },
    {
      id: "demo-pay-1005",
      residentName: "Fatima Khan",
      roomNumber: "201",
      amount: 6_500,
      method: "UPI",
      paidOnLabel: "21 Dec 2026",
      status: "Paid",
    },
  ],

  upcomingRent: [
    {
      id: "demo-due-2001",
      residentName: "Rohit Deshmukh",
      roomNumber: "203",
      amount: 8_000,
      dueDateLabel: "22 Dec",
      timingLabel: "Overdue by 3 days",
      urgency: "overdue",
    },
    {
      id: "demo-due-2002",
      residentName: "Kavita Joshi",
      roomNumber: "107",
      amount: 5_000,
      dueDateLabel: "23 Dec",
      timingLabel: "Overdue by 2 days",
      urgency: "overdue",
    },
    {
      id: "demo-due-2003",
      residentName: "Imran Sheikh",
      roomNumber: "205",
      amount: 5_000,
      dueDateLabel: "24 Dec",
      timingLabel: "Overdue by 1 day",
      urgency: "overdue",
    },
    {
      id: "demo-due-2004",
      residentName: "Vikram Singh",
      roomNumber: "105",
      amount: 8_000,
      dueDateLabel: "28 Dec",
      timingLabel: "Due in 3 days",
      urgency: "due-soon",
    },
    {
      id: "demo-due-2005",
      residentName: "Ananya Rao",
      roomNumber: "206",
      amount: 9_500,
      dueDateLabel: "29 Dec",
      timingLabel: "Due in 4 days",
      urgency: "upcoming",
    },
  ],

  notifications: [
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
  ],
};
