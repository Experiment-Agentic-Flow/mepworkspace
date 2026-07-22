import { Component } from '@angular/core';

@Component({
  selector: 'mep-price-file-processing-custom-cell-template',
  template: `
    <div
      *dxTemplate="let cell of 'customCellTemplate'"
      [attr.data-test-row]="cell.rowIndex"
      [attr.data-test-field]="cell.column.dataField"
    >
      {{ cell.data[cell.column.dataField] }}
    </div>
  `,
  standalone: false,
})
export class PriceFileProcessingCustomCellTemplateComponent {
  constructor() {}
}
