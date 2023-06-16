import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { BaseCellTemplateComponent, MEPExtensionMethods } from '@hcworkspace/shared/user-interface/mep-grid';

@Component({
  template: `
    <div
      *dxTemplate="let cell of 'distributorStockTemplate'"
      [attr.data-test-row]="cell.rowIndex"
      [attr.data-test-field]="cell.column.caption"
      [style.backgroundColor]="'white'"
      class="distributor-stock-cell"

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
      supplierQuantity: number;

    }[]
  ): string {
    const id = distributorId.split(' ')[0]
    const distributor = distributors.find((distributor) => distributor.distributorId === id);

    let supplierQuantity = distributor?.supplierQuantity;

    switch(true) {
      case supplierQuantity === null:
        return 'assets/shared/images/not-allowed.svg'
      case supplierQuantity === 0:
        return 'assets/shared/images/close.svg'
      case supplierQuantity > 0:
        return 'assets/shared/images/tick.svg'
    }

  }
}
