import { Component } from '@angular/core';

@Component({
  selector: 'mep-contractor-status-date-cell-template',
  template: `
    <div
      *dxTemplate="let cell of 'statusDateTemplate'"
      [attr.data-test-row]="cell.rowIndex"
      [attr.data-test-field]="cell.column.dataField"
    >
      <span title="{{ cell.data.statusDate | date: 'dd/MM/yyyy' }}">{{
        cell.data.statusDate | date: 'dd/MM/yyyy'
      }}</span>
    </div>
  `,
})
export class ContractorStatusDateCellTemplateComponent {
  constructor() {}
}
