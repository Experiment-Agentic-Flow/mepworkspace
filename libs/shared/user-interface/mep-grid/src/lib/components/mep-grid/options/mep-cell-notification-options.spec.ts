import {
  amberCellNotificationOption,
  createMEPCellNotification,
  greenCellNotificationOption,
  redCellNotificationOptions,
} from './mep-cell-notification-options';

describe('createGroupingOptions', () => {
  it('should provide default grid editing options', () => {
    const options = createMEPCellNotification();

    expect(options.iconMode).toEqual('cssClass');
    expect(options.iconCssClass).toEqual('ticons ticons-priority_high');
    expect(options.iconPosition).toEqual('left');
    expect(options.notificationCssClass).toEqual('notification');
    expect(options.visible).toEqual(false);
    expect(options.tooltip).toBeNull();
  });

  it('should maintain configured column options over their defaults', () => {
    const options = createMEPCellNotification({
      iconMode: 'image',
      iconPosition: 'right',
      iconImageUrl: './assets/shared/images/priority-amber.svg',
      visible: true,
      tooltip: 'tooltip',
    });

    expect(options.iconMode).toEqual('image');
    expect(options.iconPosition).toEqual('right');
    expect(options.iconImageUrl).toEqual('./assets/shared/images/priority-amber.svg');
    expect(options.visible).toEqual(true);
    expect(options.tooltip).toEqual('tooltip');
  });

  it('should show amber notification in grid cell', () => {
    expect(amberCellNotificationOption.iconMode).toEqual('image');
    expect(amberCellNotificationOption.iconImageUrl).toEqual('assets/shared/images/priority-amber.svg');
    expect(amberCellNotificationOption.notificationCssClass).toEqual('notification amber-notification');
  });

  it('should show green notification in grid cell', () => {
    expect(greenCellNotificationOption.iconMode).toEqual('image');
    expect(greenCellNotificationOption.iconImageUrl).toEqual('./assets/images/priority-green.svg');
    expect(greenCellNotificationOption.notificationCssClass).toEqual('notification green-notification');
  });

  it('should show red notification in grid cell', () => {
    expect(redCellNotificationOptions.iconMode).toEqual('image');
    expect(redCellNotificationOptions.iconImageUrl).toEqual('assets/shared/images/priority-red.svg');
    expect(redCellNotificationOptions.notificationCssClass).toEqual('notification');
  });
});
