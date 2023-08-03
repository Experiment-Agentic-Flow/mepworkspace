import { Component } from '@angular/core';

@Component({
  selector: 'mep-quotes-and-orders-currency-custom-cell-template',
  template: `
    <div
      *dxTemplate="let cell of 'currencyCustomCellTemplate'"
      [attr.data-test-row]="cell.rowIndex"
      [attr.data-test-field]="cell.column.dataField"
    >
      {{ cell.data[cell.column.dataField] | number:'1.2-2'}}
    </div>
  `,
})
export class QuotesAndOrdersCurrencyCustomCellTemplateComponent {
  constructor() {}
}
