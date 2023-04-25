import { Component } from '@angular/core';

@Component({
  selector: 'mep-quotes-and-orders-details-custom-cell-template',
  template: `
    <div
      *dxTemplate="let cell of 'customCellTemplate'"
      [attr.data-test-row]="cell.rowIndex"
      [attr.data-test-field]="cell.column.dataField"
    >
      {{ getCellValue(cell.column.dataField, cell.data[cell.column.dataField]) }}
    </div>
  `,
})
export class QuotesAndOrdersDetailsCustomCellTemplateComponent {
  constructor() {}

  getCellValue(dataField: string, data: string) {
    return dataField === 'requestPrice' || dataField === 'responsePrice' ? '$' + data : data;
  }
}
