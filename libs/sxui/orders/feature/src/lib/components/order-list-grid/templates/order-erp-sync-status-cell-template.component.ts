import { Component } from '@angular/core';

enum BackgroundColor {
  InProgress = '#0063A3',
  Completed = '#006638',
  Failed = '#DA212C',
}

@Component({
  template: `
    <div
      #erpStatusElement
      *dxTemplate="let cell of 'erpSyncStatusTemplate'"
      [attr.data-test-row]="cell.rowIndex"
      [attr.data-test-field]="cell.column.dataField"
    >
      <div>
        @if (cell.data.erpSyncStatus?.value) {
          <mep-chip
            id="order-status-{{ cell.rowIndex }}"
            text="{{ cell.data.erpSyncStatus.value }}"
            [backgroundColor]="this.getBackgroundColor(cell.data.erpSyncStatus.value)"
            [color]="'#FFFFFF'"
            [showClearButton]="false"
          >
          </mep-chip>
        }

        @if (cell.data.erpSyncStatus?.reason) {
          <dx-tooltip [target]="erpStatusElement" position="bottom" showEvent="dxhoverstart" hideEvent="dxhoverend">
            <div class="multiline">{{ cell.data.erpSyncStatus.reason }}</div>
          </dx-tooltip>
        }
      </div>
    </div>
  `,
  styles: [
    `
      .dx-template-wrapper {
        height: 24px !important;
        padding: 2px 0px;
      }

      .multiline {
        max-width: 200px;
        white-space: normal;
        word-wrap: break-word;
      }
    `,
  ],
  standalone: false,
})
export class OrderErpSyncStatusCellTemplateComponent {
  public getBackgroundColor = (cellValue: string) => {
    return this.getEnumValue(BackgroundColor, cellValue);
  };

  private getEnumValue<T>(enumObject: T, cellValue: string) {
    const keys = Object.keys(enumObject);
    const key = keys.find((key: string) => key.toLowerCase() === cellValue.toLowerCase());

    return key ? enumObject[key] : '';
  }
}
