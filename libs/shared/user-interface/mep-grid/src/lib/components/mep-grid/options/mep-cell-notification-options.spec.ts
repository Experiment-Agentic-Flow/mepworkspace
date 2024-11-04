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
    const amberCellNotification = amberCellNotificationOption();
    expect(amberCellNotification.iconMode).toEqual('image');
    expect(amberCellNotification.iconImageUrl).toEqual('assets/shared/images/priority-amber.svg');
    expect(amberCellNotification.notificationCssClass).toEqual('notification amber-notification');
  });

  it('should show green notification in grid cell', () => {
    const greenCellNotification = greenCellNotificationOption();
    expect(greenCellNotification.iconMode).toEqual('image');
    expect(greenCellNotification.iconImageUrl).toEqual('./assets/images/priority-green.svg');
    expect(greenCellNotification.notificationCssClass).toEqual('notification green-notification');
  });

  it('should show red notification in grid cell', () => {
    const redCellNotification = redCellNotificationOptions();
    expect(redCellNotification.iconMode).toEqual('image');
    expect(redCellNotification.iconImageUrl).toEqual('assets/shared/images/priority-red.svg');
    expect(redCellNotification.notificationCssClass).toEqual('notification');
  });
});
