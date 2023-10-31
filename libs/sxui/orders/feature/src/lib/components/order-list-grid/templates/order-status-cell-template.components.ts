import { Component } from "@angular/core";
import { OrderStatusEnum } from "@hcworkspace/sxui/orders/model";

enum TextColor {
  Draft = '#464B52',
  Submitted = '#0063A3',
  Ordered = '#006638',
  Declined = '#AB1F26'
};

enum BorderColor {
  Draft = '#464B52',
  Submitted = '#0063A3',
  Ordered = '#1E8A44',
  Declined = '#DA212C'
}

@Component({
  template: `
    <div
      *dxTemplate="let cell of 'statusTemplate'"
      [attr.data-test-row]="cell.rowIndex"
      [attr.data-test-field]="cell.column.dataField"
    >
      <mep-chip *transloco="let t; read: 'orders.orderStatuses'"
        id="order-status-{{ cell.rowIndex }}"
        text="{{ t(getTranslation(cell.data.status.value)) }}"
        [backgroundColor]="'#FFFFFF'"
        [color]="getTextColor(cell.data.status.value)"
        [borderColor]="getBorderColor(cell.data.status.value)"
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
    };
  };

  public getTextColor = (cellValue: string) => {
    switch(cellValue.toLocaleLowerCase()) {
      case OrderStatusEnum.Draft.toLocaleLowerCase():
        return TextColor.Draft;

      case OrderStatusEnum.Submitted.toLocaleLowerCase():
        return TextColor.Submitted;

      case OrderStatusEnum.Ordered.toLocaleLowerCase():
        return TextColor.Ordered;

      case OrderStatusEnum.Declined.toLocaleLowerCase():
        return TextColor.Declined;
    };
  };

  public getBorderColor = (cellValue: string) => {
    switch(cellValue.toLocaleLowerCase()) {
      case OrderStatusEnum.Draft.toLocaleLowerCase():
        return BorderColor.Draft;

      case OrderStatusEnum.Submitted.toLocaleLowerCase():
        return BorderColor.Submitted;

      case OrderStatusEnum.Ordered.toLocaleLowerCase():
        return BorderColor.Ordered;

      case OrderStatusEnum.Declined.toLocaleLowerCase():
        return BorderColor.Declined;
    };
  };
}
