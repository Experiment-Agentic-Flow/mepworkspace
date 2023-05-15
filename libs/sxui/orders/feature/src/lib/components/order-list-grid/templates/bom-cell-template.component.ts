import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { OrdersFacade } from '@hcworkspace/sxui/orders/data-access';
import { OrderSummaryResponse, ProjectInfo } from '@hcworkspace/sxui/orders/model';
import { StateService } from '../../../application-services/state.service';

@Component({
  selector: 'mep-bom-cell-template',
  template: `
    <div
      #bomNameElement
      *dxTemplate="let cell of 'bomTemplate'"
      [attr.data-test-row]="cell.rowIndex"
      [attr.data-test-field]="cell.column.dataField"
    >
      <a (click)="getProjectInfo(cell.data)" routerLink="/bom/{{ cell.data.bomId }}">
        {{ cell.data.bomName }}
      </a>

      <div>
        <dx-tooltip
          *ngIf="cell.data.bomName"
          [target]="bomNameElement"
          position="bottom"
          animation="{show: {delay:300}}"
          showEvent="dxhoverstart"
          hideEvent="dxhoverend"
        >
          <div class="multiline">{{ cell.data.bomName }}</div>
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
export class BomCellTemplateComponent {
  constructor(private stateService: StateService, private router: Router) {}

  public getProjectInfo(orderSummary: OrderSummaryResponse) {
    let route = this.router.getCurrentNavigation()?.previousNavigation?.finalUrl?.toString();
    let previousRoute = { route: route };

    sessionStorage.setItem('previousRoute', JSON.stringify(previousRoute));

    this.stateService.selectProject(orderSummary.projectId);
  }
}
