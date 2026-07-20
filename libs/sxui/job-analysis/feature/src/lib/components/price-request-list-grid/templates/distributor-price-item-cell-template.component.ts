import { Component } from '@angular/core';
import { JobDetails } from '@hcworkspace/sxui/job-analysis/model';

@Component({
  selector: 'mep-distributor-price-item-cell-template',
  template: `
    <div
      *dxTemplate="let cell of 'distributorPriceItemTemplate'"
      [attr.data-test-row]="cell.rowIndex"
      [attr.data-test-field]="cell.column.dataField"
    >
      <div class="fx-layout-row distributor-price-item-wrapper">
        <div class="fx-flex-50">
          <mep-chip
            [text]="getValue(cell.data, cell.column.dataField, false)"
            [ngClass]="getStatusColorClass(cell.column.dataField)"
            [showClearButton]="false"
          ></mep-chip>
        </div>
        <div class="fx-flex-50 margin-left-10">
          {{ getValue(cell.data, cell.column.dataField, true) }}
        </div>
      </div>
    </div>
  `,
  standalone: false,
})
export class DistributorPriceItemCellTemplateComponent {
  constructor() {}
  getValue(cellData: JobDetails, dataField: string, showValueFlag: boolean) {
    switch (dataField) {
      case 'mainItem':
        return showValueFlag ? cellData.mainItem : `${cellData.mainItemPercentage} %`;
      case 'altOnly':
        return showValueFlag ? cellData.altOnly : `${cellData.altOnlyPercentage} %`;
      case 'noPrice':
        return showValueFlag ? cellData.noPrice : `${cellData.noPricePercentage} %`;
      case 'noMatch':
        return showValueFlag ? cellData.noMatch : `${cellData.noMatchPercentage} %`;
    }
  }

  public getStatusColorClass = (dataField: string) => {
    return 'item-chip-' + dataField.replace(/\s/g, '').toLocaleLowerCase();
  };
}
