import { cloneDeep } from 'lodash';

export interface MEPCellNotificationOptions {
  iconMode: 'image' | 'cssClass';
  iconImageUrl?: string;
  iconCssClass?: string;
  iconPosition: 'left' | 'right';
  notificationCssClass: string;
  visible: boolean;
  tooltip?: string;
}

export const defaultMEPCellNotificationOptions: MEPCellNotificationOptions = {
  iconMode: 'cssClass',
  iconCssClass: 'ticons ticons-priority_high',
  iconPosition: 'left',
  notificationCssClass: 'notification',
  visible: false,
  tooltip: null,
};

export const createMEPCellNotification = (
  options?: Partial<MEPCellNotificationOptions>
): MEPCellNotificationOptions => {
  return cloneDeep({ ...defaultMEPCellNotificationOptions, ...options });
};

export const amberCellNotificationOption = () =>
  createMEPCellNotification({
    iconMode: 'image',
    iconImageUrl: 'assets/shared/images/priority-amber.svg',
    notificationCssClass: 'notification',
  });

export const greenCellNotificationOption = () =>
  createMEPCellNotification({
    iconMode: 'image',
    iconImageUrl: './assets/images/priority-green.svg',
    notificationCssClass: 'notification green-notification',
  });

export const redCellNotificationOptions = () =>
  createMEPCellNotification({
    iconMode: 'image',
    iconImageUrl: 'assets/shared/images/priority-red.svg',
    notificationCssClass: 'notification',
  });
