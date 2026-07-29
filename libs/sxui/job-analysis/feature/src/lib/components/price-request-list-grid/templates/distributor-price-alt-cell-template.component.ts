import { Component } from '@angular/core';

@Component({
  selector: 'mep-distributor-price-alt-cell-template',
  template: `
    <div
      *dxTemplate="let cell of 'distributorPriceAltTemplate'"
      [attr.data-test-row]="cell.rowIndex"
      [attr.data-test-field]="cell.column.dataField"
    >
      <div class="icon-wrapper">
        <a id="alt{{ cell.rowIndex }}"><img src="/assets/images/tick.svg" /></a>
      </div>
    </div>
  `,
  standalone: false,
})
export class DistributorPriceAltCellTemplateComponent {
  constructor() {}
}
