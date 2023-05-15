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
      <a #link routerLink="/projects/{{ cell.data.projectId }}">{{ cell.data.projectName }} </a>

      <div>
        <dx-tooltip
          *ngIf="isOverflow(projectNameElement, link)"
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
      a {
        white-space: nowrap;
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
})
export class OrderProjectNameCellTemplateComponent {
  isVisible = false;

  constructor() {}

  isOverflow(element: HTMLElement, link: HTMLElement): boolean {
    console.log(this.isVisible);
    console.log(element.offsetWidth);
    console.log(link.offsetWidth);

    const x = element.offsetWidth;

    if (x < link.offsetWidth) {
      this.isVisible = true;
      console.log(this.isVisible);
    }

    return this.isVisible;
  }
}
