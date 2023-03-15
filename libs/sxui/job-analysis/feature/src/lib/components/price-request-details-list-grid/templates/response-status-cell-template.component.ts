import { Component } from '@angular/core';
import { PriceRequestDetails } from '@hcworkspace/sxui/job-analysis/model';

@Component({
  selector: 'mep-response-status-cell-template',
  template: `
    <div
      *dxTemplate="let cell of 'responseStatusCellTemplate'"
      [attr.data-test-row]="cell.rowIndex"
      [attr.data-test-field]="cell.column.dataField"
    >
      <mep-chip *ngIf="cell.column.dataField == 'matchStatus'"
        [text]="cell.data.matchStatus"
        [ngClass]="getStatusColorClass(cell.data.matchStatus)"
        [showClearButton]="false"
      ></mep-chip>
      <p *ngIf="cell.column.dataField == 'responseStatus'">{{cell.data.responseStatus}}</p>
    </div>
  `,
})
export class ResponseStatusCellTemplateComponent {
  constructor() {}
  getStatusColorClass(value: string) {
    return value.replace(/\s/g, "").toLocaleLowerCase();
  }
}
