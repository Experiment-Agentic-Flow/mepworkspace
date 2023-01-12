import { Component } from '@angular/core';

@Component({
  selector: 'mep-bom-cell-template',
  template: `
    <div
      *dxTemplate="let cell of 'bomTemplate'"
      [attr.data-test-row]="cell.rowIndex"
      [attr.data-test-field]="cell.column.dataField">

    <a routerLink="/bom/{{ cell.data.bomId }}">{{ cell.data.bomName }} </a>
    </div>
  `
})

export class BomCellTemplateComponent {

  constructor() {}
}
