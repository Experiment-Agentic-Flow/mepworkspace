import { Component } from '@angular/core';

@Component({
  selector: 'mep-response-manufacturer-cell-template',
  template: `
    <div
      *dxTemplate="let cell of 'resManufacturerCellTemplate'"
      [attr.data-test-row]="cell.rowIndex"
      [attr.data-test-field]="cell.column.dataField"
    >
    <span *ngIf="cell.column.dataField==='parentRequestManufacturer'">{{ cell.data.reqManufacturer }}</span>
    <span *ngIf="cell.column.dataField==='parentResponseManufacturer'">{{ cell.data.resManufacturer }}</span>
    </div>
  `,
  standalone: false
})
export class ResponseManufacturerCellTemplateComponent {
  constructor() {}
}
