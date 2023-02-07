import { Component } from '@angular/core';

@Component({
  selector: 'mep-mapped-to-cell-template',
  template: `
      <div
      *dxTemplate="let cell of 'mappedToTemplate'"
      [attr.data-test-row]="cell.rowIndex"
      [attr.data-test-field]="cell.column.dataField"
    >
    <dx-select-box class="mapped-to"
        [dataSource]="mappedTo"
        [searchEnabled]="true"
        [(ngModel)]="cell.data.mappedTo"
      ></dx-select-box>
    </div>
  `,
})
export class MappedToCellTemplateComponent {
  constructor() {}
  public mappedTo = ["Header 1", "Header 2", "Header 3", "Derived Header", "Derived Value", "Derived UOM"]
}
