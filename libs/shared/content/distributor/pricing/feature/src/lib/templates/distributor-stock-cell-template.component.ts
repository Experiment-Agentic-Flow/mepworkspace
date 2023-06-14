import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { BaseCellTemplateComponent, MEPExtensionMethods } from '@hcworkspace/shared/user-interface/mep-grid';

@Component({
  template: `
    <div
      *dxTemplate="let cell of 'distributorStockTemplate'"
      [attr.data-test-row]="cell.rowIndex"
      [attr.data-test-field]="cell.column.dataField"
      [style.backgroundColor]="'white'"
      class="distributor-cell"

    >
      <img id="distributorStock" [src]="getDistributorStockImage(cell.column.dataField, cell.data.distributors)"/>
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DistributorStockCellTemplateComponent extends BaseCellTemplateComponent {
  @Input() extensionMethods: MEPExtensionMethods;
  @Input() isGroupingApplied: boolean;

  getDistributorStockImage(
    distributorId: string,
    distributors: {
      distributorId: string;
      isPriceExists: boolean;
      distributorTotalPrice: number;
      supplierQuantity: number;

    }[]
  ): string {
    const distributor = distributors.find((distributor) => distributor.distributorId === distributorId);

    let value = distributor?.supplierQuantity;

    switch(true) {
      case null:
        return 'assets/shared/images/not-allowed.svg'
      case value === 0:
        return 'assets/shared/images/close.svg'
      case value > 0:
        return 'assets/shared/images/tick.svg'
    }

  }
}
