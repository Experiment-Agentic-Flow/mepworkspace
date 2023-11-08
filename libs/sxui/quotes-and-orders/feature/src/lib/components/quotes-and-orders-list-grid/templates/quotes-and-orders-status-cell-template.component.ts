import { Component } from '@angular/core';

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
      <mep-chip class="cell-container" *ngIf="cell.data.status"
        id="quotesAndOrdersStatus"
        text="{{ cell.data.status }}"
        [color]="getTextColor(cell.data.status)"
        [backgroundColor]="getBackgroundColor(cell.data.status)"
        [showClearButton]="false"
      ></mep-chip>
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
