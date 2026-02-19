import { Component } from '@angular/core';

@Component({
  selector: 'mep-order-project-name-cell-template',
  template: `
    <div
      #projectNameElement
      *dxTemplate="let cell of 'projectNameTemplate'"
      [attr.data-test-row]="cell.rowIndex"
      [attr.data-test-field]="cell.column.dataField"
    >
      <a class="text-wrap" routerLink="/projects/{{ cell.data.projectId }}">{{ cell.data.projectName }} </a>

      <div>
        @if (cell.data.projectName) {
          <dx-tooltip
            [target]="projectNameElement"
            position="bottom"
            animation="{show: {delay:300}}"
            showEvent="dxhoverstart"
            hideEvent="dxhoverend"
          >
            <div class="multiline">{{ cell.data.projectName }}</div>
          </dx-tooltip>
        }
      </div>
    </div>
  `,
  styles: [
    `
      .text-wrap {
        white-space: nowrap !important;
        overflow: hidden;
        text-overflow: ellipsis;
        display: block;
      }

      .multiline {
        max-width: 200px;
        white-space: normal;
        word-wrap: break-word;
      }
    `,
  ],
  standalone: false,
})
export class OrderProjectNameCellTemplateComponent {
  constructor() {}
}
