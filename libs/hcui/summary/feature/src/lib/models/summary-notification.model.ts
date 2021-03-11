export interface SummaryNotificationModel {
  controlName: string;
  heading: string;
  message: string;
  type: 'info' | 'warning' | 'error';
  priority: number,
  isPricingUpdate: boolean;
}