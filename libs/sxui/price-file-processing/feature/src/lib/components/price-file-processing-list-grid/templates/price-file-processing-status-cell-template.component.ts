import { Component } from '@angular/core';

@Component({
  selector: 'mep-price-file-processing-status-cell-template',
  template: `
    <div
      *dxTemplate="let cell of 'statusCellTemplate'"
      [attr.data-test-row]="cell.rowIndex"
      [attr.data-test-field]="cell.column.dataField"
    >
      <mep-chip
        *ngIf="cell.data.status"
        [text]="cell.data.status"
        [ngClass]="getStatusColorClass(cell.data.status, cell.data.processedPercentage)"
        [showClearButton]="false"
      ></mep-chip>
    </div>
  `,
})
export class PriceFileProcessingStatusCellTemplateComponent {
  constructor() { }
  getStatusColorClass(value: string, processedPercentage: number) {
    if (processedPercentage > 0 && processedPercentage < 100) {
      return 'price-file-processing-warning';
    } else {
      return 'price-file-processing-' + value.replace(/\s/g, '').toLocaleLowerCase();
    }
  }
}
