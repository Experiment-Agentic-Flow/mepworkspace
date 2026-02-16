import { Component } from '@angular/core';
import { OrderStatusEnum } from '@hcworkspace/sxui/orders/model';

enum TextColor {
  Draft = '#252A2E',
  Submitted = '#FFFFFF',
  Ordered = '#FFFFFF',
  Declined = '#FFFFFF',
  ChangesPending = '#252A2E',
}

enum BackgroundColor {
  Draft = '#CBCDD6',
  Submitted = '#0063A3',
  Ordered = '#006638',
  Declined = '#DA212C',
  ChangesPending = '#FBAD26',
}

@Component({
  template: `
    <div
      *dxTemplate="let cell of 'statusTemplate'"
      [attr.data-test-row]="cell.rowIndex"
      [attr.data-test-field]="cell.column.dataField"
    >
      @if (cell.data.status) {
        <div class="cell-container">
          <mep-chip
            *transloco="let t; read: 'orders.orderStatuses'"
            id="order-status-{{ cell.rowIndex }}"
            text="{{ t(getTranslation(cell.data.status.value)) }}"
            [backgroundColor]="getBackgroundColor(cell.data.status.value)"
            [color]="getTextColor(cell.data.status.value)"
            [showClearButton]="false"
          >
          </mep-chip>
        </div>
      }
    </div>
  `,
  styles: [
    `
      .cell-container {
        padding: 14px 0px;
      }
    `,
  ],
  standalone: false,
})
export class OrderStatusCellTemplateComponent {
  public getTranslation = (cellValue: string) => {
    switch (cellValue.toLocaleLowerCase()) {
      case OrderStatusEnum.Draft.toLocaleLowerCase():
        return 'draft';

      case OrderStatusEnum.Submitted.toLocaleLowerCase():
        return 'submitted';

      case OrderStatusEnum.Ordered.toLocaleLowerCase():
        return 'ordered';

      case OrderStatusEnum.Declined.toLocaleLowerCase():
        return 'declined';

      case OrderStatusEnum.ChangesPending.toLocaleLowerCase():
        return 'review';
      default:
        return 'unknown';
    }
  };

  public getTextColor = (cellValue: string) => {
    return this.getEnumValue(TextColor, cellValue);
  };

  public getBackgroundColor = (cellValue: string) => {
    return this.getEnumValue(BackgroundColor, cellValue);
  };

  private getEnumValue<T>(enumObject: T, cellValue: string) {
    const keys = Object.keys(enumObject);
    const key = keys.find((key: string) => key.toLowerCase() === cellValue.toLowerCase());

    return key ? enumObject[key] : '';
  }
}
