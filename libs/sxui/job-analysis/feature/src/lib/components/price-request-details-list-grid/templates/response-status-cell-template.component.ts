import { Component } from '@angular/core';
import { PriceRequestDetails } from '@hcworkspace/sxui/job-analysis/model';

@Component({
  selector: 'mep-response-status-cell-template',
  template: `
    <div
      *dxTemplate="let cell of 'responseStatusCellTemplate'"
      [attr.data-test-row]="cell.rowIndex"
      [attr.data-test-field]="cell.column.dataField"
    >
      <mep-chip
        [text]="getValue(cell.data, cell.column.dataField)"
        color="#000"
        backgroundColor="#16DB93"
        [showClearButton]="false"
      ></mep-chip>
    </div>
  `,
})
export class ResponseStatusCellTemplateComponent {
  constructor() {}
  getValue(cellData: PriceRequestDetails, dataField: string) {
    switch (dataField) {
      case 'matchStatus':
        return cellData.matchStatus;
      case 'responseStatus':
        return cellData.responseStatus;
    }
  }
}
