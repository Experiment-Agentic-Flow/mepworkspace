import { Component } from '@angular/core';
import { BomModel } from '@hcworkspace/sxui/procurement-projects/model';
import { SxuiProjectsFacade } from '@hcworkspace/sxui/procurement-projects/data-access';

@Component({
  selector: 'mep-project-name-cell-template',
  template: `
    <div
      #projectNameElement
      *dxTemplate="let cell of 'projectNameTemplate'"
      [attr.data-test-row]="cell.rowIndex"
      [attr.data-test-field]="cell.column.dataField"
    >
      <a class="text-wrap" (click)="getProjectInfo(cell.data)" routerLink="/projects/{{ cell.data.projectId }}"
        >{{ cell.data.projectName }}
      </a>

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
export class ProjectNameCellTemplateComponent {
  constructor(private projectsFacade: SxuiProjectsFacade) {}

  public getProjectInfo(bom: BomModel) {
    this.projectsFacade.selectProject(bom.projectId);
  }
}
