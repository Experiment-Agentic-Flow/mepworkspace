import { NotificationViewMenuModel } from "@hcworkspace/hcui/shared/ui";

export interface SummaryNotificationModel {
  controlName: string;
  heading: string;
  message: string;
  type: 'info' | 'warning' | 'error';
  priority: number;
  showViewButton: boolean;
  viewMenuItems: NotificationViewMenuModel[];
  showUpdateAllButton: boolean;
}