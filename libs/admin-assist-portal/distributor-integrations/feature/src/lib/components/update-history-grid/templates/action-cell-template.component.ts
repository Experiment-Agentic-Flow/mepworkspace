import { Component, ChangeDetectionStrategy } from '@angular/core';

@Component({
  selector: 'mep-action-cell-template',
  template: `
    <div
      *dxTemplate="let cell of 'actionTemplate'"
      [attr.data-test-row]="cell.rowIndex"
      [attr.data-test-field]="cell.column.dataField"
    >
      <span id="action">{{ cell.data | action }}</span>
    </div>
  `,
  styles: [],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class ActionCellTemplateComponent {
  constructor() {}
}
