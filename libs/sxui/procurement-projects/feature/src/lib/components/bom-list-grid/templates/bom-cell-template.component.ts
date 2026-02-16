import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { BomModel } from '@hcworkspace/sxui/procurement-projects/model';
import { SxuiProjectsFacade } from '@hcworkspace/sxui/procurement-projects/data-access';

@Component({
  selector: 'mep-bom-cell-template',
  template: `
    <div
      #bomNameElement
      *dxTemplate="let cell of 'bomTemplate'"
      [attr.data-test-row]="cell.rowIndex"
      [attr.data-test-field]="cell.column.dataField"
    >
      <a class="text-wrap" (click)="getProjectInfo(cell.data)" routerLink="/bom/{{ cell.data.id }}">
        {{ cell.data.name }}
      </a>

      <div>
        @if (cell.data.name) {
          <dx-tooltip
            [target]="bomNameElement"
            position="bottom"
            animation="{show: {delay:300}}"
            showEvent="dxhoverstart"
            hideEvent="dxhoverend"
          >
            <div class="multiline">{{ cell.data.name }}</div>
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
export class BomCellTemplateComponent {
  constructor(
    private router: Router,
    private projectsFacade: SxuiProjectsFacade
  ) {}

  public getProjectInfo(bom: BomModel) {
    let route = this.router.getCurrentNavigation()?.previousNavigation?.finalUrl?.toString();
    let previousRoute = { route: route };

    sessionStorage.setItem('previousRoute', JSON.stringify(previousRoute));

    this.projectsFacade.selectProject(bom.projectId);
  }
}
