import {
  amberCellNotificationOption,
  cheapestPriceNotificationOption,
  createMEPCellNotification,
  greenCellNotificationOption,
} from './mep-cell-notification-options';

describe('createGroupingOptions', () => {
  it('should provide default grid editing options', () => {
    const options = createMEPCellNotification();

    expect(options.iconMode).toEqual('cssClass');
    expect(options.iconCssClass).toEqual('ticons ticons-priority_high');
    expect(options.iconPosition).toEqual('left');
    expect(options.notificationCssClass).toEqual('amber-notification');
    expect(options.visible).toEqual(false);
    expect(options.tooltip).toBeNull();
  });

  it('should maintain configured column options over their defaults', () => {
    const options = createMEPCellNotification({
      iconMode: 'image',
      iconPosition: 'right',
      iconImageUrl: './assets/images/priority-amber.svg',
      visible: true,
      tooltip: 'tooltip',
    });

    expect(options.iconMode).toEqual('image');
    expect(options.iconPosition).toEqual('right');
    expect(options.iconImageUrl).toEqual('./assets/images/priority-amber.svg');
    expect(options.visible).toEqual(true);
    expect(options.tooltip).toEqual('tooltip');
  });

  it('should show amber notification in grid cell', () => {
    expect(amberCellNotificationOption.iconMode).toEqual('image');
    expect(amberCellNotificationOption.iconImageUrl).toEqual('./assets/images/priority-amber.svg');
  });

  it('should show green notification in grid cell', () => {
    expect(greenCellNotificationOption.iconMode).toEqual('image');
    expect(greenCellNotificationOption.iconImageUrl).toEqual('./assets/images/priority-green.svg');
    expect(greenCellNotificationOption.notificationCssClass).toEqual('green-notification');
  });

  it('should show cheapest price notification in grid cell', () => {
    expect(cheapestPriceNotificationOption.iconMode).toEqual('image');
    expect(cheapestPriceNotificationOption.iconImageUrl).toEqual('./assets/images/cheapest-price.svg');
    expect(cheapestPriceNotificationOption.notificationCssClass).toEqual('cheapest-price-notification');
  });
});
