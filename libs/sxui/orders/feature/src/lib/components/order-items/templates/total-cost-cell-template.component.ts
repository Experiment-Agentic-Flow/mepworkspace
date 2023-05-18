import { ChangeDetectionStrategy, Component, Inject, Input, LOCALE_ID } from '@angular/core';
import { BaseCellTemplateComponent, MEPExtensionMethods } from '@hcworkspace/shared/user-interface/mep-grid';

@Component({
  selector: 'mep-total-cost-cell-template',
  template: `
    <div
      *dxTemplate="let cell of 'totalCostCellTemplate'"
      [attr.data-test-row]="cell.rowIndex"
      [attr.data-test-field]="cell.column.dataField"
      [title]="cell.text"
      mepCellNotification
      [notificationOption]="showCellNotification(cell)"
    >
      {{ cell.text | currency: cell.data.currency }}
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TotalCostCellTemplateComponent extends BaseCellTemplateComponent {
  @Input() extensionMethods: MEPExtensionMethods;
  @Input() isGroupingApplied: boolean;
}
