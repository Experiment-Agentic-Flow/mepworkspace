export interface SummaryNotificationModel {
  heading: string;
  message: string;
  type: 'info' | 'warning' | 'error';
  priority: number;
  key: 'pricingUpdate' | 'missingPrice' | 'missingLabor';
}
