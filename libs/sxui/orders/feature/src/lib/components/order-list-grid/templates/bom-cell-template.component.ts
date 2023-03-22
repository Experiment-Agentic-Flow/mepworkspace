import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { OrdersFacade } from '@hcworkspace/sxui/orders/data-access';
import { OrderSummary, ProjectInfo } from '@hcworkspace/sxui/orders/model';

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
    private ordersFacade: OrdersFacade,
    private router: Router,) {}

  public getProjectInfo(orderSummary: OrderSummary)
  {
    let route = this.router.getCurrentNavigation()?.previousNavigation?.finalUrl?.toString();
    let previousRoute = { route: route };

    sessionStorage.setItem('previousRoute', JSON.stringify(previousRoute));

    let projectInfo: ProjectInfo = {
      id: orderSummary.projectId,
      name: orderSummary.projectName
    }

    this.ordersFacade.loadProjectInfo(projectInfo);
  }
}
