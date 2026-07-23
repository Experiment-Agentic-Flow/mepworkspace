import { Component } from '@angular/core';

@Component({
  selector: 'mep-response-status-cell-template',
  template: `
    <div
      *dxTemplate="let cell of 'responseStatusCellTemplate'"
      [attr.data-test-row]="cell.rowIndex"
      [attr.data-test-field]="cell.column.dataField"
    >
      {{ cell.data.responseStatus }}
    </div>
  `,
  standalone: false,
})
export class ResponseStatusCellTemplateComponent {
  constructor() {}
}
