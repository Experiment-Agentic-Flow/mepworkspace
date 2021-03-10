import { Component, Input } from '@angular/core';
import { BaseCellTemplateComponent, createMEPCellNotification, MEPExtensionMethods } from '@hcworkspace/hcui/shared/ui';
import { dxDataGridColumn } from 'devextreme/ui/data_grid';
import { ISummaryNotificationCellTemplate } from './summary-notification-cell-template.interface';

@Component({
  selector: 'mep-summary-pricing-update-cell-template',
  templateUrl: './summary-notification-cell-template.component.html',
})
export class SummaryPricingUpdateCellTemplateComponent
  extends BaseCellTemplateComponent
  implements ISummaryNotificationCellTemplate {
  @Input() extensionMethods: MEPExtensionMethods;
  @Input() isGroupingApplied: boolean;

  constructor() {
    super();
  }

  templateName = 'summaryPricingUpdateCellTemplate';
  notificationOption = createMEPCellNotification({
    iconMode: 'image',
    iconImageUrl: './assets/images/pricing_update.svg',
    iconPosition: 'left',
    notificationCssClass: 'pricing-update-notification',
  });

  showNotification(cell: { data: any; column?: dxDataGridColumn }) {
    return null;
    // return (
    //   this.extensionMethods?.showPricingUpdateNotification && this.extensionMethods.showPricingUpdateNotification(cell)
    // );
  }
}
