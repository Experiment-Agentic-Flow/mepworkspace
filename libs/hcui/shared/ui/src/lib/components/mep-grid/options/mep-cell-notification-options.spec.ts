import { createMEPCellNotification } from "@hcworkspace/hcui/shared/ui";

describe('createGroupingOptions', () => {

  it('should provide default grid editing options', () => {
    const options = createMEPCellNotification()

    expect(options.iconMode).toEqual('cssClass');
    expect(options.iconCssClass).toEqual('ticons ticons-warning');
    expect(options.iconPosition).toEqual('left');
    expect(options.notificationCssClass).toEqual('missing-notification');
  });

  it('should maintain configured column options over their defaults', () => {
    const options = createMEPCellNotification({
     iconMode: 'image',
     iconPosition: 'right',
     iconImageUrl: './assets/images/warning-notification.svg'
    })

    expect(options.iconMode).toEqual('image');
    expect(options.iconPosition).toEqual('right');
    expect(options.iconImageUrl).toEqual('./assets/images/warning-notification.svg');
  });
});