import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { OrdersFacade } from '@hcworkspace/sxui/orders/data-access';
import { OrderSummaryResponse, ProjectInfo } from '@hcworkspace/sxui/orders/model';
import { StateService } from '../../../application-services/state.service';

@Component({
  selector: 'mep-bom-cell-template',
  template: `
    <div
      *dxTemplate="let cell of 'bomTemplate'"
      [attr.data-test-row]="cell.rowIndex"
      [attr.data-test-field]="cell.column.dataField">

    <a (click)="getProjectInfo(cell.data)" routerLink="/bom/{{ cell.data.bomId }}">{{ cell.data.bomName }} </a>
    </div>
  `
})

export class BomCellTemplateComponent {

  constructor(
    private stateService: StateService,
    private router: Router,) {}

  public getProjectInfo(orderSummary: OrderSummaryResponse)
  {
    let route = this.router.getCurrentNavigation()?.previousNavigation?.finalUrl?.toString();
    let previousRoute = { route: route };

    sessionStorage.setItem('previousRoute', JSON.stringify(previousRoute));

    this.stateService.selectProject(orderSummary.projectId);
  }
}
