import { Component } from '@angular/core';

@Component({
  selector: 'order-total-cost-cell-template',
  template: `
    <div
      *dxTemplate="let cell of 'orderTotalCostCellTemplate'"
      [attr.data-test-row]="cell.rowIndex"
      [attr.data-test-field]="cell.column.dataField"
    >
      {{ cell.data[cell.column.dataField] | number }}
    </div>
  `,
  standalone: false,
})
export class OrderTotalCostCellTemplateComponent {
  constructor() {}
}
