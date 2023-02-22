import { Component } from '@angular/core';

@Component({
  selector: 'mep-distributor-price-item-cell-template',
  template: `
    <div
      *dxTemplate="let cell of 'distributorPriceItemTemplate'"
      [attr.data-test-row]="cell.rowIndex"
      [attr.data-test-field]="cell.column.dataField"
    >
      <div class="fx-layout-row">
        <div class="fx-flex-50">
          <mep-chip
            [text]="cell.data.mainItem + '%'"
            [backgroundColor]="'#FFFFFF'"
            [color]="'#006638'"
            [borderColor]="'#1E8A44'"
            [showClearButton]="false"
          ></mep-chip>
        </div>
        <div class="fx-flex-50 margin-left-10">
          {{ cell.data.mainItem }}
        </div>
      </div>
    </div>
  `,
})
export class DistributorPriceItemCellTemplateComponent {
  constructor() {}
}
