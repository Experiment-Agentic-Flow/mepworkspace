import { Component, Input } from '@angular/core';
import { Catalog } from '@hcworkspace/data-models/estimate-models';
import { BaseCellTemplateComponent, MEPExtensionMethods } from '@hcworkspace/shared/user-interface/mep-grid';

@Component({
  template: `
    <div
      *dxTemplate="let cell of 'discountMultiplierTemplate'"
      [attr.data-test-row]="cell.rowIndex"
      [attr.data-test-field]="cell.column.dataField"
      [ngClass]="{
        'cell-value-manually-changed': isCellManuallyChanged(cell),
        'read-only-cell': !(cell.data.unitPrice > 0),
      }"
    >
      <span *ngIf="displayCellWithValue(cell)">
        {{ cell.data.discountMultiplier | translocoDecimal: { minimumFractionDigits: 3, maximumFractionDigits: 3 } }}
      </span>
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: false,
})
export class DiscountMultiplierCellTemplateComponent extends BaseCellTemplateComponent {
  @Input() extensionMethods: MEPExtensionMethods;
  @Input() isGroupingApplied: boolean;

  displayCellWithValue(cell: any): boolean {
    return cell.data.unitPrice > 0 && !(cell.data.catalog === Catalog.Typical);
  }
}
