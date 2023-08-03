import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { BaseCellTemplateComponent, MEPExtensionMethods } from '@hcworkspace/shared/user-interface/mep-grid';

@Component({
  selector: 'mep-sxui-supplier-price-cell-template',
  template: `
    <div
      *dxTemplate="let cell of 'supplierPriceCellTemplate'"
      [attr.data-test-row]="cell.rowIndex"
      [attr.data-test-field]="cell.column.name"
      [title]="cell.text"
      mepCellNotification
      [notificationOption]="showCellNotification(cell)"
    >
      <a>{{ getSupplierPrice(cell.data.responsePricing) | number:'1.2' }}</a>
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SupplierPriceCellTemplateComponent extends BaseCellTemplateComponent {
  @Input() extensionMethods: MEPExtensionMethods;
  @Input() isGroupingApplied: boolean;

  getSupplierPrice(responsePricing: any): number {
    return responsePricing.uomQuantity > 0 ? (responsePricing.unitPrice * responsePricing.quantity) / responsePricing.uomQuantity : 0;
  }
}
