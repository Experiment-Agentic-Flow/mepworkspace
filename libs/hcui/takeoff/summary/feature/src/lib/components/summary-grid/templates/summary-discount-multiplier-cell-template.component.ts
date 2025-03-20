import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { BaseCellTemplateComponent, MEPExtensionMethods } from '@hcworkspace/shared/user-interface/mep-grid';

@Component({
  selector: 'mep-summary-discount-multiplier-cell-template',
  template: `
    <div
      *dxTemplate="let cell of 'summaryDiscountMultiplierTemplate'"
      [attr.data-test-row]="cell.rowIndex"
      [attr.data-test-field]="cell.column.dataField"
      [ngClass]="{
        'cell-value-manually-changed': isCellManuallyChanged(cell),
        'read-only-cell': !(cell.data.unitPrice > 0)
      }"
    >
      <span *ngIf="cell.data.unitPrice > 0">
        {{ cell.data.discountMultiplier | translocoDecimal: { minimumFractionDigits: 3, maximumFractionDigits: 3 } }}
      </span>
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: false
})
export class SummaryDiscountMultiplierCellTemplateComponent extends BaseCellTemplateComponent {
  @Input() extensionMethods: MEPExtensionMethods;
  @Input() isGroupingApplied: boolean;
}
