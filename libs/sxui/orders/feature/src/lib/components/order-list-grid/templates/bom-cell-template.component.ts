import { Component } from '@angular/core';
import { OrdersFacade } from '@hcworkspace/sxui/orders/data-access';
import { OrderSummary, ProjectInfo } from '@hcworkspace/sxui/orders/model';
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

  constructor(private ordersFacade: OrdersFacade, private stateService: StateService) {}

  public getProjectInfo(orderSummary: OrderSummary)
  {
    let projectInfo: ProjectInfo = {
      id: orderSummary.projectId,
      name: orderSummary.projectName
    }

    this.ordersFacade.loadProjectInfo(projectInfo);
    this.stateService.selectProject(null);
  }
}
