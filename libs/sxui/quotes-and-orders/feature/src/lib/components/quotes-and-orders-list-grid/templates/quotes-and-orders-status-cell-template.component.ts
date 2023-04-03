import { Component } from '@angular/core';

@Component({
  selector: 'mep-quotes-and-orders-status-cell-template',
  template: `
    <div
      *dxTemplate="let cell of 'statusCellTemplate'"
      [attr.data-test-row]="cell.rowIndex"
      [attr.data-test-field]="cell.column.dataField"
    >
      <mep-chip
        *ngIf="cell.data.status"
        [text]="cell.data.status"
        [ngClass]="getStatusColorClass(cell.data.status)"
        [showClearButton]="false"
        id="quotesOrdersStatusValue{{cell.rowIndex}}"
      ></mep-chip>
    </div>
  `,
})
export class QuotesAndOrdersStatusCellTemplateComponent {
  constructor() {}
  getStatusColorClass(value: string) {
    return 'quotes-orders-' + value.replace(/\s/g, '').toLocaleLowerCase();
  }
}
