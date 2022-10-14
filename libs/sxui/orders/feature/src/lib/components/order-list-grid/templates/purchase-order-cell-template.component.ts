import { StateService } from '../../../application-services/state.service';
import { Component } from "@angular/core";
import { Router } from '@angular/router';
import { map, take} from 'rxjs/operators';
import { TranslocoService } from '@ngneat/transloco';

@Component({
  selector: 'mep-purchase-order-cell-template',
  template: `
    <div
      *dxTemplate="let cell of 'purchaseOrderTemplate'"
      [attr.data-test-row]="cell.rowIndex"
      [attr.data-test-field]="cell.column.dataField"
    >
    <a href="javascript:;" (click)="navigateToOrders(cell.data.id)">{{cell.data.purchaseOrderNo}}</a>
    </div>
  `
})

export class PurchaseOrderCellTemplateComponent{

  constructor(private router: Router, private stateService: StateService, private translocoService: TranslocoService){
  }

  public navigateToOrders(orderId: string){

    this.stateService.selectedProject$.pipe(
      map((selectedProject) => {
        return [
          {
            name: this.translocoService.translateObject('orders.projects'),
            path: '/projects',
          },
          {
            name: selectedProject.name,
            path: '/projects/' + selectedProject?.id,
          },
          {
            name: this.translocoService.translateObject('orders.orders'),
            path: "/orders/orderlist"
          }
        ]
      }),
      take(1)
    ).subscribe((breadCrumbs) => {
      this.router.navigate(['/orders'],
      {
        queryParams: {orderIds: [orderId]},
        state: {
          breadCrumbs: [...breadCrumbs]
        }
      });
    });
  }
}
