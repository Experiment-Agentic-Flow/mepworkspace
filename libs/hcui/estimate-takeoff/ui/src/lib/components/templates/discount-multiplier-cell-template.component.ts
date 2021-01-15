import { Component, Input } from '@angular/core';
import { BaseCellTemplateComponent, MEPExtensionMethods } from '@hcworkspace/hcui/shared/ui';

@Component({
  template: `
    <div
      *dxTemplate="let cell of 'discountMultiplierTemplate'"
      [attr.data-test-row]="cell.rowIndex"
      [attr.data-test-field]="cell.column.dataField"
      [ngClass]="{
        'cell-value-manually-changed':
          extensionMethods.isCellManuallyChanged && extensionMethods.isCellManuallyChanged(cell.data, cell.column)
      }"
    >
      <span *ngIf="cell.data.price > 0">
        {{ cell.data.discountMultiplier | translocoDecimal: { minimumFractionDigits: 3, maximumFractionDigits: 3 } }}
      </span>
    </div>
  `
})
export class DiscountMultiplierCellTemplateComponent implements BaseCellTemplateComponent {
  @Input() extensionMethods: MEPExtensionMethods;
}
