import * as _ from 'lodash';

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
  notificationCssClass: 'amber-notification',
  visible: false,
  tooltip: null,
};

export const createMEPCellNotification = (
  options?: Partial<MEPCellNotificationOptions>
): MEPCellNotificationOptions => {
  return _.cloneDeep({ ...defaultMEPCellNotificationOptions, ...options });
};

export const amberCellNotificationOption = createMEPCellNotification({
  iconMode: 'image',
  iconImageUrl: './assets/images/priority-amber.svg',
});

export const greenCellNotificationOption = createMEPCellNotification({
  iconMode: 'image',
  iconImageUrl: './assets/images/priority-green.svg',
  notificationCssClass: 'green-notification',
});

export const cheapestPriceNotificationOption = createMEPCellNotification({
  iconMode: 'image',
  iconImageUrl: './assets/images/cheapest-price.svg',
  notificationCssClass: 'cheapest-price-notification',
});
