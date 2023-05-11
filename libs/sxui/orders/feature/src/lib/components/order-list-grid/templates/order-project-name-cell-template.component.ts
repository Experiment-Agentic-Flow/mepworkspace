import { Component } from '@angular/core';

@Component({
  selector: 'mep-order-project-name-cell-template',
  template: `
    <div
      #projectNameElement
      *dxTemplate="let cell of 'projectNameTemplate'"
      [attr.data-test-row]="cell.rowIndex"
      [attr.data-test-field]="cell.column.dataField"
      class="text-wrap"
    >
      <a routerLink="/projects/{{ cell.data.projectId }}">{{ cell.data.projectName }} </a>

      <div>
        <dx-tooltip
          *ngIf="cell.data.projectName"
          [target]="projectNameElement"
          position="bottom"
          animation="{show: {delay:300}}"
          showEvent="dxhoverstart"
          hideEvent="dxhoverend"
        >
          <div class="multiline">{{ cell.data.projectName }}</div>
        </dx-tooltip>
      </div>
    </div>
  `,
  styles: [
    `
      .text-wrap {
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }

      .multiline {
        max-width: 200px;
        white-space: normal;
        word-wrap: break-word;
      }
    `,
  ],
})
export class OrderProjectNameCellTemplateComponent {
  constructor() {}
}
