import { Component } from '@angular/core';

@Component({
  selector: 'mep-distributor-price-alt-cell-template',
  template: `
    <div
      *dxTemplate="let cell of 'distributorPriceAltTemplate'"
      [attr.data-test-row]="cell.rowIndex"
      [attr.data-test-field]="cell.column.dataField"
    ></div>
  `,
})
export class DistributorPriceAltCellTemplateComponent {
  constructor() {}
}
