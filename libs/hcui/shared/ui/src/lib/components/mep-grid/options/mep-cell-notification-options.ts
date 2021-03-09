export interface MEPCellNotificationOptions {
  iconMode: 'image' | 'cssClass';
  iconImageUrl?: string;
  iconCssClass?: string;
  iconPosition: 'left' | 'right';
  notificationCssClass: string;
}

export const defaultMEPCellNotificationOptions: MEPCellNotificationOptions = {
    iconMode: 'cssClass',
    iconCssClass: 'ticons ticons-warning',
    iconPosition: 'left',
    notificationCssClass: 'missing-notification'
};

export const createMEPCellNotification = (options?: Partial<MEPCellNotificationOptions>): MEPCellNotificationOptions => {
    return { ...defaultMEPCellNotificationOptions, ...options };
  };


