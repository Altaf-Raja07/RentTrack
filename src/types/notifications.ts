export type NotificationTone = "success" | "warning" | "danger";

export interface DemoNotification {
  id: string;
  title: string;
  description: string;
  timeLabel: string;
  tone: NotificationTone;
}
