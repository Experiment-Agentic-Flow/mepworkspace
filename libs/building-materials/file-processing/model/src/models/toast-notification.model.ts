import { ToastNotificationType } from '../enums/toast-notification-type.enum';

export interface ToastNotification {
  message: string;
  type: ToastNotificationType;
  fieldName?: string;
}
