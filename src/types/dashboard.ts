export type PaymentMethod = "UPI" | "Bank Transfer" | "Cash";

export interface RecentPayment {
  id: string;
  residentName: string;
  roomNumber: string;
  amount: number;
  method: PaymentMethod;
  paidOnLabel: string;
  status: "Paid";
}

export type RentUrgency = "overdue" | "due-soon" | "upcoming";

export interface UpcomingRentItem {
  id: string;
  residentName: string;
  roomNumber: string;
  amount: number;
  dueDateLabel: string;
  timingLabel: string;
  urgency: RentUrgency;
}

export interface MonthlyCollectionPoint {
  month: string;
  collected: number;
  pending: number;
}

export type NotificationTone = "success" | "warning" | "danger";

export interface DemoNotification {
  id: string;
  title: string;
  description: string;
  timeLabel: string;
  tone: NotificationTone;
}

export interface DashboardStatsSummary {
  totalResidents: number;
  newResidentsThisMonth: number;
  rentBilled: number;
  rentCollected: number;
  rentPending: number;
  residentsPending: number;
  overdueAmount: number;
  overdueCount: number;
}

export interface DemoDashboardData {
  stats: DashboardStatsSummary;
  monthlyCollection: MonthlyCollectionPoint[];
  recentPayments: RecentPayment[];
  upcomingRent: UpcomingRentItem[];
  notifications: DemoNotification[];
}
