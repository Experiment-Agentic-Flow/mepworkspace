import { Component } from '@angular/core';

@Component({
  selector: 'mep-contractor-name-cell-template',
  template: `
    <div
      *dxTemplate="let cell of 'contractorNameTemplate'"
      [attr.data-test-row]="cell.rowIndex"
      [attr.data-test-field]="cell.column.dataField"
    >
      <b title="{{ cell.data.contractorName }}">{{ cell.data.contractorName }}</b>
    </div>
  `,
  standalone: false,
})
export class ContractorNameCellTemplateComponent {
  constructor() {}
}
