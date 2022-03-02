import { NOTIFICATION_COMMANDS } from './notification-commands';

export interface NotificationMessage {
  action: NOTIFICATION_COMMANDS;
  actionParams: { [key: string]: any } | { [key: string]: any[]};
}
