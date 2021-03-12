export interface SummaryNotificationModel {
  heading: string;
  message: string;
  type: 'info' | 'warning' | 'error';
  priority: number,
  isPricingUpdate: boolean;
}