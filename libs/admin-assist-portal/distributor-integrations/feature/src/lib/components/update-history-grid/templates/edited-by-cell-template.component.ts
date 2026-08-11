import { Component, ChangeDetectionStrategy } from '@angular/core';

@Component({
  selector: 'mep-edited-by-cell-template',
  template: `
    <div
      *dxTemplate="let cell of 'editedByTemplate'"
      [attr.data-test-row]="cell.rowIndex"
      [attr.data-test-field]="cell.column.dataField"
    >
      <span id="editedBy">{{ cell.data.actionBy | shortName }}</span>
    </div>
  `,
  styles: [],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class EditedByCellTemplateComponent {
  constructor() {}
}
