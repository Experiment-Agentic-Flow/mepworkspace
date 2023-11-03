import { Component } from '@angular/core';
import { BomModel } from "@hcworkspace/sxui/procurement-projects/model";
import { StateService } from "@hcworkspace/sxui/orders/feature";

@Component({
  selector: 'mep-project-name-cell-template',
  template: `
    <div
      #projectNameElement
      *dxTemplate="let cell of 'projectNameTemplate'"
      [attr.data-test-row]="cell.rowIndex"
      [attr.data-test-field]="cell.column.dataField"
    >
      <a class="text-wrap" (click)="getProjectInfo(cell.data)" routerLink="/projects/{{ cell.data.projectId }}">{{ cell.data.projectName }} </a>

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
})
export class ProjectNameCellTemplateComponent {
  constructor(private stateService: StateService) {}

  public getProjectInfo(bom: BomModel) {
    this.stateService.selectProject(bom.projectId);
  }
}
