import { Component } from '@angular/core';

@Component({
  selector: 'mep-response-manufacturer-cell-template',
  template: `
    <div
      *dxTemplate="let cell of 'resManufacturerCellTemplate'"
      [attr.data-test-row]="cell.rowIndex"
      [attr.data-test-field]="cell.column.dataField"
    >
      {{ cell.data.resManufacturer }}
    </div>
  `,
})
export class ResponseManufacturerCellTemplateComponent {
  constructor() {}
}