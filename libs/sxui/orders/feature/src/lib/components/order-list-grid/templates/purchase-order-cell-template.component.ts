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

  constructor(
    private router: Router,
    private stateService: StateService,
    private translocoService: TranslocoService){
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
      const currentPageUrl = this.router.routerState.snapshot.url;
      const returnToText = this.getReturnToText(currentPageUrl);
      this.router.navigate(['/orders'],
      {
        queryParams: {orderIds: [orderId]},
        state: {
          returnToText: returnToText,
          previousRoute: currentPageUrl,
          breadCrumbs: [...breadCrumbs]
        }
      });
    });
  }

  private getReturnToText(currentPageUrl: string) {
    if(currentPageUrl === '/orders/orderlist') {
      return this.translocoService.translateObject('orders.orders');
    }
    //have to handle it differently
    return this.translocoService.translateObject('orders.orders');
  }
}
