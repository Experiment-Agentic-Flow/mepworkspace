import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { BaseCellTemplateComponent, MEPExtensionMethods } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoService } from '@jsverse/transloco';

@Component({
  selector: 'mep-distributor-stock-cell-template',
  template: `
    <div
      #distributorStockElement
      *dxTemplate="let cell of 'distributorStockTemplate'"
      [attr.data-test-row]="cell.rowIndex"
      [attr.data-test-field]="cell.column.caption"
      [style.backgroundColor]="'white'"
      class="distributor-stock-cell"
    >
      <img
        [attr.data-test-field]="getDistributorStockId(cell.column.dataField, cell.data.distributors)"
        [src]="getDistributorStockImage(cell.column.dataField, cell.data.distributors)"
      />

      @if (cell.data.distributors) {
        <dx-tooltip
          [target]="distributorStockElement"
          position="bottom"
          showEvent="dxhoverstart"
          hideEvent="dxhoverend"
        >
          <div class="multiline">{{ getDistributorStockName(cell.column.dataField, cell.data.distributors) }}</div>
        </dx-tooltip>
      }
    </div>
  `,
  styles: [
    `
      .multiline {
        max-width: 200px;
        white-space: normal;
        word-wrap: break-word;
      }
    `,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: false,
})
export class DistributorStockCellTemplateComponent extends BaseCellTemplateComponent {
  @Input() extensionMethods: MEPExtensionMethods;
  @Input() isGroupingApplied: boolean;

  constructor(private translocoService: TranslocoService) {
    super();
  }

  getDistributorStockImage(
    distributorId: string,
    distributors: {
      distributorId: string;
      supplierQuantity: number;
    }[]
  ): string {
    const supplierQuantity = this.getSupplierQuantity(distributorId, distributors);

    switch (true) {
      case supplierQuantity === null:
        return 'assets/shared/images/not-allowed.svg';
      case supplierQuantity === 0:
        return 'assets/shared/images/close.svg';
      case supplierQuantity > 0:
        return 'assets/shared/images/tick.svg';
    }
  }

  getDistributorStockName(
    distributorId: string,
    distributors: {
      distributorId: string;
      supplierQuantity: number;
    }[]
  ): string {
    const supplierQuantity = this.getSupplierQuantity(distributorId, distributors);

    switch (true) {
      case supplierQuantity === null:
        return this.translocoService.translate(
          'distributorPricing.priceResultsGrid.distributorNotParticipatingInStockQuantity'
        );
      case supplierQuantity === 0:
        return this.translocoService.translate('distributorPricing.priceResultsGrid.itemNotInStock');
      case supplierQuantity > 0:
        return this.translocoService.translate('distributorPricing.priceResultsGrid.itemStock');
    }
  }

  getDistributorStockId(
    distributorId: string,
    distributors: {
      distributorId: string;
      supplierQuantity: number;
    }[]
  ): string {
    const supplierQuantity = this.getSupplierQuantity(distributorId, distributors);

    switch (true) {
      case supplierQuantity === null:
        return 'distributorNotParticipating';
      case supplierQuantity === 0:
        return 'itemNotInStock';
      case supplierQuantity > 0:
        return 'itemStock';
    }
  }

  private getSupplierQuantity(
    distributorId: string,
    distributors: {
      distributorId: string;
      supplierQuantity: number;
    }[]
  ): number {
    const id = distributorId.split(' ')[0];
    const distributor = distributors.find((distributor) => distributor.distributorId === id);

    return distributor?.supplierQuantity;
  }
}
