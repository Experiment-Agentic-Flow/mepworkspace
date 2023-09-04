import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { BaseCellTemplateComponent, MEPExtensionMethods } from '@hcworkspace/shared/user-interface/mep-grid';
import { Column } from 'devextreme/ui/data_grid';

@Component({
  template: `
    <div
      *dxTemplate="let cell of 'distributorPriceTemplate'"
      [attr.data-test-row]="cell.rowIndex"
      [attr.data-test-field]="cell.column.caption"
      [style.backgroundColor]="'white'"
      class="distributor-cell"
      [ngClass]="getDistributorIsClickableAndSelected(cell.column.dataField, cell.data.distributors)"
    >
      <div class="cell-container">
        <div class="image-container">
          <img
            *ngIf="displayLowestPriceIcon(cell)"
            [attr.data-test-field] = "lowestPriceIcon"
            src="assets/shared/images/lowest-price.svg"
          />

          <img
            *ngIf="displayAlternatePriceIcon(cell)"
            [attr.data-test-field] = "alternatePriceIcon"
            src="assets/shared/images/alternate-item.svg"
          />
        </div>

          {{
            getDistributorPrice(cell.column.dataField, cell.data.distributors)
              | translocoDecimal: { minimumFractionDigits: 2, maximumFractionDigits: 2 }
          }}
      </div>
    </div>
  `,
   styles: [`
    .cell-container {
    display: flex;
    justify-content: space-between;
    align-items: center;
    width: 100%;
  },

  .image-container {
    display: flex;
    gap: 10px;
  }
 `],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DistributorPriceCellTemplateComponent extends BaseCellTemplateComponent {
  @Input() extensionMethods: MEPExtensionMethods;
  @Input() isGroupingApplied: boolean;

  getDistributorPrice(
    distributorId: string,
    distributors: {
      distributorId: string;
      isPriceExists: boolean;
      distributorTotalPrice: number;
    }[]
  ): number {
    const distributor = distributors.find((distributor) => distributor.distributorId === distributorId);
    return distributor?.isPriceExists ? distributor.distributorTotalPrice : null;
  }

  getDistributorIsClickableAndSelected(
    distributorId: string,
    distributors: { distributorId: string; isSelected: boolean; isPriceExists: boolean }[]
  ): string {
    const distributor = distributors.find((distributor) => distributor.distributorId === distributorId);
    let classString = distributor?.isPriceExists ? 'clickable' : '';
    classString = distributor?.isSelected ? classString + ' selected' : classString;
    return classString;
  }

  displayLowestPriceIcon(cell: { data?: any; column?: Column }): boolean {
    const distributor = cell.data.distributors.find((d) => d.distributorId === cell.column.dataField);

    return distributor.isPriceExists && distributor.distributorTotalPrice === cell.data.lowestPrice;
  }

  displayAlternatePriceIcon(cell: { data?: any; column?: Column }): boolean {
    const distributor = cell.data.distributors.find((d) => d.distributorId === cell.column.dataField);

    return distributor.isPriceExists &&  cell.data.isAlternate;
  }
}
