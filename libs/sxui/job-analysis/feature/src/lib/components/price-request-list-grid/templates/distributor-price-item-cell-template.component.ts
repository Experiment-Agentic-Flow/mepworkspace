import { Component } from '@angular/core';

@Component({
  selector: 'mep-distributor-price-item-cell-template',
  template: `
    <div
      *dxTemplate="let cell of 'distributorPriceItemTemplate'"
      [attr.data-test-row]="cell.rowIndex"
      [attr.data-test-field]="cell.column.dataField"
    >
    </div>
  `,
})
export class DistributorPriceItemCellTemplateComponent {
  constructor() {}
}
