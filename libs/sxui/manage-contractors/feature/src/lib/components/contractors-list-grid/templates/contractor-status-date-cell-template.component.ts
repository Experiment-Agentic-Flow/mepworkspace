import { Component } from '@angular/core';

@Component({
  selector: 'mep-contractor-status-date-cell-template',
  template: `
    <div
      *dxTemplate="let cell of 'statusDateTemplate'"
      [attr.data-test-row]="cell.rowIndex"
      [attr.data-test-field]="cell.column.dataField"
      
    >
      <span title="{{ cell.data.statusDate | translocoDate }}">{{
        cell.data.statusDate | translocoDate
      }}</span>
    </div>
  `,
  standalone: false
})
export class ContractorStatusDateCellTemplateComponent {
  constructor() {}
}
