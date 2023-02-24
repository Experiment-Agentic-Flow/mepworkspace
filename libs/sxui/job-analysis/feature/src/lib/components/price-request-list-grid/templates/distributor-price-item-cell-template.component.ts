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
            [text]=" getValue(cell.data,cell.column.dataField,false)"
            [backgroundColor]="'#FFFFFF'"
            [color]="'#006638'"
            [borderColor]="'#1E8A44'"
            [showClearButton]="false"
          ></mep-chip>
        </div>
        <div class="fx-flex-50 margin-left-10">
          {{getValue(cell.data,cell.column.dataField,true)}}
        </div>
      </div>
    </div>
  `,
})
export class DistributorPriceItemCellTemplateComponent {
  constructor() {};
  getValue(cellData,dataField,showValueFlag) {
    switch (dataField) {
      case 'mainItem':
        return showValueFlag ? cellData.mainItem : `${cellData.mainItem} %`;
      case 'altOnly':
        return showValueFlag ? cellData.altOnly : `${cellData.altOnly} %`;
      case 'noPrice':
        return showValueFlag ? cellData.noPrice : `${cellData.noPrice} %`;
      case 'noMatch':
        return showValueFlag ? cellData.noMatch : `${cellData.noMatch} %`;
    }
  }

}
