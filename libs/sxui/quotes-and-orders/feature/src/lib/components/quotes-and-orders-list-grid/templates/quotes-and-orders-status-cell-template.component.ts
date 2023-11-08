import { Component } from '@angular/core';
import { QuotesAndOrdersStatus } from '@hcworkspace/sxui/quotes-and-orders/model';

enum TextColor {
  Approved = "#FFFFFF",
  Canceled = "#FFFFFF",
  Declined = "#FFFFFF",
  Pending = "#FFFFFF"
}

enum BackgroundColor {
  Approved = "#006638",
  Canceled = "#DA212C",
  Declined = "#DA212C",
  Pending = "#0063A3"
}

@Component({
  selector: 'mep-quotes-and-orders-status-cell-template',
  template: `
    <div
      *dxTemplate="let cell of 'statusCellTemplate'"
      [attr.data-test-row]="cell.rowIndex"
      [attr.data-test-field]="cell.column.dataField"
    >
    <div class="cell-container" *ngIf="cell.data.status">
      <mep-chip
        id="quotesAndOrdersStatus"
        *transloco="let t; read: 'quotesAndOrders.quotesAndOrdersListGrid.quotesAndOrdersStatus'"
        text="{{ t(getTranslation(cell.data.status)) }}"
        [color]="getTextColor(cell.data.status)"
        [backgroundColor]="getBackgroundColor(cell.data.status)"
        [showClearButton]="false"
      ></mep-chip>
    </div>
    </div>
  `,
  styles: [
    `
      .cell-container {
        padding: 12px 0px
      }
    `,
  ],
})
export class QuotesAndOrdersStatusCellTemplateComponent {
  constructor() {}
  getStatusColorClass(value: string) {
    return 'quotes-orders-' + value.replace(/\s/g, '').toLocaleLowerCase();
  }

  public getTranslation = (cellValue: string) => {
    switch(cellValue.toLocaleLowerCase()) {
      case QuotesAndOrdersStatus.Approved.toLocaleLowerCase():
        return 'approved';

      case QuotesAndOrdersStatus.Canceled.toLocaleLowerCase():
        return 'canceled';
      
      case QuotesAndOrdersStatus.Declined.toLocaleLowerCase():
        return 'declined';

      case QuotesAndOrdersStatus.Pending.toLocaleLowerCase():
        return 'pending';
    };
  };

  public getTextColor = (cellValue: string) => {
    return this.getEnumValue(TextColor, cellValue);
    
  };

  public getBackgroundColor = (cellValue: string) => {
    return this.getEnumValue(BackgroundColor, cellValue);
  };

  private getEnumValue<T>(enumObject: T, cellValue: string) {
    const keys = Object.keys(enumObject);
    const key = keys.find((key: string) => key.toLowerCase() === cellValue.replace(/\s/g, '').toLowerCase());

    return key ? enumObject[key] : '';
  };
}
