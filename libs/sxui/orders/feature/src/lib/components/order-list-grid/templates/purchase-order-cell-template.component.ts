import { OrdersFacade } from '@hcworkspace/sxui/orders/data-access';
import { Component } from "@angular/core";
import { of } from 'rxjs';

@Component({
  selector: 'mep-purchase-order-cell-template',
  template: `
    <div
      *dxTemplate="let cell of 'purchaseOrderTemplate'"
      [attr.data-test-row]="cell.rowIndex"
      [attr.data-test-field]="cell.column.dataField"
    >
    <a href="orders/{{cell.data.id}}" (click)="setPurchaseOrderNumberId(cell.data.id)">{{cell.data.purchaseOrderNo}}</a>
    </div>
  `
})

export class PurchaseOrderCellTemplateComponent{

  constructor(private ordersFacade: OrdersFacade){
  }

  public setPurchaseOrderNumberId(id: string){
    this.ordersFacade.setOrderId(id);
  }

}
