import { CommonModule } from '@angular/common';
import { TranslocoLocaleModule } from '@jsverse/transloco-locale';
import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { DxTemplateModule } from 'devextreme-angular';
import { Catalog } from '@hcworkspace/data-models/estimate-models';
import { BaseCellTemplateComponent, MEPExtensionMethods } from '@hcworkspace/shared/user-interface/mep-grid';
import dxDataGrid, { Column } from 'devextreme/ui/data_grid';
import { PriceOrigin } from '@hcworkspace/takeoff/estimate/model';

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
      @if (displayCellWithValue(cell)) {
        <span>
          {{ cell.data.discountMultiplier | translocoDecimal: { minimumFractionDigits: 3, maximumFractionDigits: 3 } }}
        </span>
      }
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: true,
  imports: [CommonModule, DxTemplateModule, TranslocoLocaleModule],
})
export class DiscountMultiplierCellTemplateComponent extends BaseCellTemplateComponent {
  @Input() extensionMethods: MEPExtensionMethods;
  @Input() isGroupingApplied: boolean;

  displayCellWithValue(cell: any): boolean {
    return cell.data.unitPrice > 0 && !(cell.data.catalog === Catalog.Typical);
  }

  override isCellManuallyChanged(cell: { data?: any; component?: dxDataGrid; column?: Column }) {
    return cell.data.priceOrigin === PriceOrigin.EstimateDiscounted;
  }
}
