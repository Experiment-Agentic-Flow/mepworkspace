import { Component, Input } from '@angular/core';
import { BaseCellTemplateComponent, MEPExtensionMethods } from '@hcworkspace/hcui/shared/ui';

@Component({
  template: `
    <div
      *dxTemplate="let cell of 'discountMultiplierTemplate'"
      [attr.data-test-row]="cell.rowIndex"
      [attr.data-test-field]="cell.column.dataField"
      [ngClass]="{
        'cell-value-manually-changed': isCellManuallyChanged(cell)
      }"
    >
      <span *ngIf="cell.data.unitPrice > 0">
        {{ 100 - cell.data.discountMultiplier*100 | translocoDecimal: { minimumFractionDigits: 3, maximumFractionDigits: 3 } }}
      </span>
    </div>
  `,
})
export class DiscountMultiplierCellTemplateComponent extends BaseCellTemplateComponent {
  @Input() extensionMethods: MEPExtensionMethods;
  @Input() isGroupingApplied: boolean;
}
