import { Component } from '@angular/core';
import { PriceFileStatus } from '@hcworkspace/sxui/price-file-processing/model';

enum TextColor {
  Completed = "#FFFFFF",
  Failed = "#FFFFFF",
  CompletedWarning = "#252A2E"
}

enum BackgroundColor {
  Completed = "#006638",
  Failed = "#DA212C",
  CompletedWarning = "#FBAD26"
}

@Component({
  selector: 'mep-price-file-processing-status-cell-template',
  template: `
    <div
      *dxTemplate="let cell of 'statusCellTemplate'"
      [attr.data-test-row]="cell.rowIndex"
      [attr.data-test-field]="cell.column.dataField"
    >
    <div class="cell-container" *ngIf="cell.data.status">
      <mep-chip *transloco="let t; read: 'priceFileProcessing.priceFileProcessingListGrid.priceFileStatus'"
        id="priceFileProcessingStatus"
        text="{{ t(getTranslation(cell.data.status)) }}"
        [color]="getTextColor(cell.data.status, cell.data.processedPercentage)"
        [backgroundColor]="getBackgroundColor(cell.data.status, cell.data.processedPercentage)"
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
export class PriceFileProcessingStatusCellTemplateComponent {
  public getTranslation = (cellValue: string) => {
    switch(cellValue.toLocaleLowerCase()) {
      case PriceFileStatus.Failed.toLocaleLowerCase():
        return 'failed';

      case PriceFileStatus.Completed.toLocaleLowerCase():
        return 'completed';
    };
  };

  public getTextColor = (cellValue: string, processedPercentage: number) => {
    return (processedPercentage > 0 && processedPercentage < 100) ? 
    this.getEnumValue(TextColor, cellValue + "Warning") :
    this.getEnumValue(TextColor, cellValue)
    
  };

  public getBackgroundColor = (cellValue: string, processedPercentage: number) => {
    return (processedPercentage > 0 && processedPercentage < 100) ?
    this.getEnumValue(BackgroundColor, cellValue + "Warning") :
    this.getEnumValue(BackgroundColor, cellValue)
  };

  private getEnumValue<T>(enumObject: T, cellValue: string) {
    const keys = Object.keys(enumObject);
    const key = keys.find((key: string) => key.toLowerCase() === cellValue.replace(/\s/g, '').toLowerCase());

    return key ? enumObject[key] : '';
  };
}
