import { Component } from '@angular/core';

@Component({
  selector: 'mep-response-manufacturer-cell-template',
  template: `
    <div
      *dxTemplate="let cell of 'resManufacturerCellTemplate'"
      [attr.data-test-row]="cell.rowIndex"
      [attr.data-test-field]="cell.column.dataField"
    >
      @if (cell.column.dataField === 'parentRequestManufacturer') {
        <span>{{ cell.data.reqManufacturer }}</span>
      }
      @if (cell.column.dataField === 'parentResponseManufacturer') {
        <span>{{ cell.data.resManufacturer }}</span>
      }
    </div>
  `,
  standalone: false,
})
export class ResponseManufacturerCellTemplateComponent {
  constructor() {}
}
