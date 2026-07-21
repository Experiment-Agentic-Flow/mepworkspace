import { Component } from '@angular/core';

@Component({
  selector: 'mep-price-file-processing-date-cell-template',
  template: `
    <div
      *dxTemplate="let cell of 'dateTemplate'"
      [attr.data-test-row]="cell.rowIndex"
      [attr.data-test-field]="cell.column.dataField"
    >
      {{ cell.data[cell.column.dataField] | translocoDate }}
    </div>
  `,
  standalone: false,
})
export class PriceFileProcessingDateCellTemplateComponent {
  constructor() {}

  ngOnInit() {}
}
