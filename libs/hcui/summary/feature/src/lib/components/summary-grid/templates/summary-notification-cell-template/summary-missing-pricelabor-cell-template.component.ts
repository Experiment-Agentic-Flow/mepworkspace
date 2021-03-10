import { Component, Input } from '@angular/core';
import { BaseCellTemplateComponent, createMEPCellNotification, MEPExtensionMethods } from '@hcworkspace/hcui/shared/ui';
import { dxDataGridColumn } from 'devextreme/ui/data_grid';
import { ISummaryNotificationCellTemplate } from './summary-notification-cell-template.interface';

@Component({
  selector: 'mep-summary-missing-pricelabor-cell-template',
  templateUrl: './summary-notification-cell-template.component.html',
})
export class SummaryMissingPriceLaborCellTemplateComponent
  extends BaseCellTemplateComponent
  implements ISummaryNotificationCellTemplate {
  @Input() extensionMethods: MEPExtensionMethods;
  @Input() isGroupingApplied: boolean;

  constructor() {
    super();
  }

  templateName = 'summaryMissingPriceLaborCellTemplate';
  notificationOption = createMEPCellNotification({
    iconMode: 'image',
    iconImageUrl: './assets/images/warning.svg',
    iconPosition: 'left',
  });

  showNotification(cell: { data?: any; column?: dxDataGridColumn }): boolean {
    return false;
    //return this.extensionMethods?.showMissingNotification && this.extensionMethods.showMissingNotification(cell);
  }
}
