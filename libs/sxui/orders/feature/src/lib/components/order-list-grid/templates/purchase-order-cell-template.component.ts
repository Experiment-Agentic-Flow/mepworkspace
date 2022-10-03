import { Component } from "@angular/core";
import { Router } from '@angular/router';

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

  constructor(private router: Router){
  }

  public navigateToOrders(orderId: string){
    this.router.navigate(['/orders'], {
      queryParams: {orderIds: [orderId]}
    })
  }

}
