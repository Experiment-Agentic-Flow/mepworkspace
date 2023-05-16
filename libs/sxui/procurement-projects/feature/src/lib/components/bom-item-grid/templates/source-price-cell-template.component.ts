import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { BaseCellTemplateComponent, MEPExtensionMethods } from '@hcworkspace/shared/user-interface/mep-grid';

@Component({
  selector: 'mep-source-price-cell-template',
  template: `
    <div
      *dxTemplate="let cell of 'sourcePriceCellTemplate'"
      [attr.data-test-row]="cell.rowIndex"
      [attr.data-test-field]="cell.column.dataField"
      [title]="cell.text"
      mepCellNotification
      [notificationOption]="showCellNotification(cell)"
    >
      {{ cell.text | currency: display:'symbol':locale }}
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SupplierPriceCellTemplateComponent extends BaseCellTemplateComponent {
  @Input() extensionMethods: MEPExtensionMethods;
  @Input() isGroupingApplied: boolean;
}
