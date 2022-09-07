import { Component } from "@angular/core";
import { OrderStatusEnum } from "@hcworkspace/sxui/orders/model";

@Component({
  template: `
    <div
      *dxTemplate="let cell of 'statusTemplate'"
      [attr.data-test-row]="cell.rowIndex"
      [attr.data-test-field]="cell.column.dataField"
    >
      <mep-chip *transloco="let t; read: 'orders.orderStatuses'"
        id="order-status-{{ cell.rowIndex }}"
        text="{{ t(getTranslation(cell.data.status)) }}"
        [backgroundColor]="'#808080'"
        [showClearButton]="false"
      >
      </mep-chip>
    </div>
  `
})

export class OrderStatusCellTemplateComponent {
  public getTranslation = (cellValue: string) => {
    switch(cellValue.toLocaleLowerCase()) {
      case OrderStatusEnum.Draft.toLocaleLowerCase():
        return 'draft';

      case OrderStatusEnum.Submitted.toLocaleLowerCase():
        return 'submitted';

      case OrderStatusEnum.Ordered.toLocaleLowerCase():
        return 'ordered';

      case OrderStatusEnum.Declined.toLocaleLowerCase():
        return 'declined';

      case OrderStatusEnum.ChangesPending.toLocaleLowerCase():
        return 'changesPending';
      default:
        return 'unknown';
    }
  }
}
