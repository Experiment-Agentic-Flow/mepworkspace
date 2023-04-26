import { Component } from '@angular/core';

@Component({
  selector: 'mep-quotes-and-orders-details-custom-cell-template',
  template: `
    <div
      *dxTemplate="let cell of 'customCellTemplate'"
      [attr.data-test-row]="cell.rowIndex"
      [attr.data-test-field]="cell.column.dataField"
    >
      <ng-container *ngIf="getDisplayStatus(cell.column.dataField); else elseBlock">
        {{ cell.data[cell.column.dataField] | currency: 'USD' }}
      </ng-container>
      <ng-template #elseBlock>{{ cell.data[cell.column.dataField] }}</ng-template>
    </div>
  `,
})
export class QuotesAndOrdersDetailsCustomCellTemplateComponent {
  constructor() {}

  getDisplayStatus(dataField: string) {
    switch (dataField) {
      case 'requestPrice':
        return true;

      case 'responsePrice':
        return true;

      default:
        return false;
    }
  }
}
