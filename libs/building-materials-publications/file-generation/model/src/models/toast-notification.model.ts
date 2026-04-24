import { ToastNotificationTypes } from '../enums';

export type ToastNotificationType = `${ToastNotificationTypes}`;

export interface ToastNotification {
  type: ToastNotificationType;
  title?: string;
  message: string;
  visible: boolean;
}
