import { Component } from "@angular/core";

@Component({
  selector: 'mep-order-project-name-cell-template',
  template: `
    <div *dxTemplate="let cell of 'projectNameTemplate'"
      [attr.data-test-row]="cell.rowIndex"
      [attr.data-test-field]="cell.column.dataField">

      <a routerLink="/projects/{{ cell.data.projectId }}">{{ cell.data.projectName }} </a>
    </div>
  `
})

export class OrderProjectNameCellTemplateComponent {
  constructor() { }
}
