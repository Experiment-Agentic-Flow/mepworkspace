import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import {
  amberCellNotificationOption,
  BaseCellTemplateComponent,
  createMEPCellNotification,
  MEPExtensionMethods,
  SharedUserInterfaceMepGridModule,
} from '@hcworkspace/shared/user-interface/mep-grid';
import { PriceOrigin } from '@hcworkspace/takeoff/estimate/model';
import { TranslocoService } from '@jsverse/transloco';
import { Column } from 'devextreme/ui/data_grid';
import { DxTemplateModule } from 'devextreme-angular';

@Component({
  selector: 'mep-net-price-cell-template',
  template: `
    <div
      *dxTemplate="let cell of 'netPriceCellTemplate'"
      [attr.data-test-row]="cell.rowIndex"
      [attr.data-test-field]="cell.column.dataField"
      [title]="cell.text"
      [ngClass]="{
        'cell-value-manually-changed': isCellManuallyChanged(cell),
      }"
      mepCellNotification
      [notificationOption]="showCellNotification(cell)"
    >
      {{ cell.text }}
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: true,
  imports: [CommonModule, DxTemplateModule, SharedUserInterfaceMepGridModule],
})
export class NetPriceCellTemplateComponent extends BaseCellTemplateComponent {
  @Input() extensionMethods: MEPExtensionMethods;
  @Input() isGroupingApplied: boolean;

  constructor(private translocoService: TranslocoService) {
    super();
  }

  showCellNotification = (cell: { data?: any; column?: Column }) => {
    // Skip notifications for designation items in specific fields
    if (cell.column.dataField === 'netPrice') {
      if (cell.data.priceOrigin === PriceOrigin.UserDefined || cell.data.priceOrigin === PriceOrigin.UserDiscounted) {
        return this.showNetPriceCellNotification();
      }
      if (cell.data.priceOrigin === PriceOrigin.SupplierPriced) {
        return this.showSupplierPricedCellNotification();
      }
      return this.showMissingValueCellNotification(cell);
    }
  };

  private showMissingValueCellNotification(cell) {
    const notification = amberCellNotificationOption();
    notification.visible = !(cell.data[cell.column.dataField] > 0);
    return notification;
  }

  private showSupplierPricedCellNotification() {
    return createMEPCellNotification({
      iconMode: 'image',
      iconImageUrl: './assets/images/truck.svg',
      tooltip: this.translocoService.translateObject('takeoffSharedUi.notifications.supplierPriceTooltip'),
      visible: true,
    });
  }

  private showNetPriceCellNotification() {
    return createMEPCellNotification({
      iconMode: 'image',
      iconImageUrl: './assets/images/user-icon.svg',
      tooltip: this.translocoService.translateObject('takeoffSharedUi.notifications.summaryNetPriceTooltip'),
      visible: true,
    });
  }
}
