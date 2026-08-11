import { Component, ChangeDetectionStrategy } from '@angular/core';

@Component({
  selector: 'mep-size-cell-template',
  template: `<div
    id="sizeCellTemplate"
    *dxTemplate="let cell of 'sizeCellTemplate'"
    [attr.data-test-row]="cell.rowIndex"
    [attr.data-test-field]="cell.column.dataField"
    class="text-truncate"
    [title]="cell.data.sizeString"
  >
    {{ cell.data.sizeString }}
  </div>`,
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class SizeCellTemplateComponent {
  constructor() {}
}
