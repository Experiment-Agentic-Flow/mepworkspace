import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { BaseCellTemplateComponent, MEPExtensionMethods } from '@hcworkspace/shared/user-interface/mep-grid';

@Component({
  selector: 'mep-distributor-stock-cell-tempalte',
  template: `
    <div
      #distributorStockElement
      *dxTemplate="let cell of 'distributorStockTemplate'"
      [attr.data-test-row]="cell.rowIndex"
      [attr.data-test-field]="cell.column.caption"
      [style.backgroundColor]="'white'"
      class="distributor-stock-cell"

    >
      <img [id]="getDistributorStockId(cell.column.dataField, cell.data.distributors)" [src]="getDistributorStockImage(cell.column.dataField, cell.data.distributors)"/>

       <dx-tooltip *ngIf="cell.data.distributors" [target]="distributorStockElement" position="bottom" showEvent="dxhoverstart" hideEvent="dxhoverend">
          <div class="multiline">{{ getDistributorStockName(cell.column.dataField, cell.data.distributors) }}</div>
        </dx-tooltip>
    </div>
  `,
  styles: [`
    .multiline {
      max-width: 200px;
      white-space: normal;
      word-wrap: break-word;
    }
  `],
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

    switch (true) {
      case supplierQuantity === null:
        return 'assets/shared/images/not-allowed.svg'
      case supplierQuantity === 0:
        return 'assets/shared/images/close.svg'
      case supplierQuantity > 0:
        return 'assets/shared/images/tick.svg'
    }
  }

  getDistributorStockName(
    distributorId: string,
    distributors: {
      distributorId: string;
      supplierQuantity: number;

    }[]
  ): string {
    const id = distributorId.split(' ')[0]
    const distributor = distributors.find((distributor) => distributor.distributorId === id);

    let supplierQuantity = distributor?.supplierQuantity;

    switch (true) {
      case supplierQuantity === null:
        return 'Distributor not participating in stock quantity'
      case supplierQuantity === 0:
        return 'Item not in stock'
      case supplierQuantity > 0:
        return 'Item stock > 0'
    }
  }

  getDistributorStockId(
    distributorId: string,
    distributors: {
      distributorId: string;
      supplierQuantity: number;

    }[]
  ): string {
    const id = distributorId.split(' ')[0]
    const distributor = distributors.find((distributor) => distributor.distributorId === id);

    let supplierQuantity = distributor?.supplierQuantity;

    switch (true) {
      case supplierQuantity === null:
        return 'distributorNotParticipating'
      case supplierQuantity === 0:
        return 'itemNotInStock'
      case supplierQuantity > 0:
        return 'itemStock'
    }
  }
}
