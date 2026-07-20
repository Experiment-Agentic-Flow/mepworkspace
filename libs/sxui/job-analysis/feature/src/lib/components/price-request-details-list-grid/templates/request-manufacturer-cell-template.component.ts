import { Component } from '@angular/core';

@Component({
  selector: 'mep-request-manufacturer-cell-template',
  template: `
    <div
      *dxTemplate="let cell of 'reqManufacturerCellTemplate'"
      [attr.data-test-row]="cell.rowIndex"
      [attr.data-test-field]="cell.column.dataField"
    >
      {{ cell.data.reqManufacturer }}
    </div>
  `,
  standalone: false,
})
export class RequestManufacturerCellTemplateComponent {
  constructor() {}
}
