import { Component } from '@angular/core';

enum BackgroundColor {
  Approved = '#006638',
  Canceled = '#DA212C',
  Declined = '#DA212C',
  Pending = '#0063A3',
}

@Component({
  selector: 'mep-quotes-and-orders-status-cell-template',
  template: `
    <div
      *dxTemplate="let cell of 'statusCellTemplate'"
      [attr.data-test-row]="cell.rowIndex"
      [attr.data-test-field]="cell.column.dataField"
    >
      @if (cell.data.status) {
        <mep-chip
          class="cell-container"
          id="quotesAndOrdersStatus"
          text="{{ cell.data.status }}"
          color="#FFFFFF"
          [backgroundColor]="getBackgroundColor(cell.data.status)"
          [showClearButton]="false"
        ></mep-chip>
      }
    </div>
  `,
  styles: [
    `
      .cell-container {
        padding: 12px 0px;
      }
    `,
  ],
  standalone: false,
})
export class QuotesAndOrdersStatusCellTemplateComponent {
  public getBackgroundColor = (cellValue: string) => {
    return this.getEnumValue(BackgroundColor, cellValue);
  };

  private getEnumValue<T>(enumObject: T, cellValue: string) {
    const keys = Object.keys(enumObject);
    const key = keys.find((key: string) => key.toLowerCase() === cellValue.replace(/\s/g, '').toLowerCase());

    return key ? enumObject[key] : '';
  }
}
