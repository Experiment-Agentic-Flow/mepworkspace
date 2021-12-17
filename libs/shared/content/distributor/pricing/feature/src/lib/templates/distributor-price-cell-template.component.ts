import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { BaseCellTemplateComponent, MEPExtensionMethods } from '@hcworkspace/shared/user-interface/mep-grid';

@Component({
  template: `
    <div
      *dxTemplate="let cell of 'distributorPriceTemplate'"
      [attr.data-test-row]="cell.rowIndex"
      [attr.data-test-field]="cell.column.dataField"
      [style.backgroundColor]="'white'"
    >
      {{
        getDistributorPrice(cell.data.quantity, cell.data.distributors, cell.column.dataField)
          | translocoDecimal: { minimumFractionDigits: 2, maximumFractionDigits: 2 }
      }}
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DistributorPriceCellTemplateComponent extends BaseCellTemplateComponent {
  @Input() extensionMethods: MEPExtensionMethods;
  @Input() isGroupingApplied: boolean;

  getDistributorPrice(
    quantity: number,
    distributors: { distributorId: string; distributorPrice: number; uom: string; isPriceExists: boolean }[],
    distributorId: string
  ): number {
    const distributor = distributors.find((distributor) => distributor.distributorId === distributorId);

    if (distributor?.isPriceExists) {
      let priceLaborUnit = parseFloat(distributor.uom);
      priceLaborUnit = isNaN(priceLaborUnit) ? 0 : priceLaborUnit;
      return priceLaborUnit > 0 ? quantity * (distributor.distributorPrice / priceLaborUnit) : 0;
    }

    return null;
  }
}
