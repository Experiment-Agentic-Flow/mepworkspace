import { Component } from '@angular/core';

@Component({
  selector: 'mep-match-status-cell-template',
  template: `
    <div
      *dxTemplate="let cell of 'matchStatusCellTemplate'"
      [attr.data-test-row]="cell.rowIndex"
      [attr.data-test-field]="cell.column.dataField"
    >
      <mep-chip
        id="matchStatus"
        *ngIf="cell.data.matchStatus"
        [text]="cell.data.matchStatus"
        [ngClass]="getStatusColorClass(cell.data.matchStatus)"
        [showClearButton]="false"
      ></mep-chip>
    </div>
  `,
})
export class MatchStatusCellTemplateComponent {
  constructor() {}
  getStatusColorClass(value: string) {
    return value.replace(/\s/g, '').toLocaleLowerCase();
  }
}
