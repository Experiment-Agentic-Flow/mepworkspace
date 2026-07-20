import { Component } from '@angular/core';

@Component({
  selector: 'mep-contractor-branch-cell-template',
  template: `
    <div
      *dxTemplate="let cell of 'branchTemplate'"
      [attr.data-test-row]="cell.rowIndex"
      [attr.data-test-field]="cell.column.dataField"
    >
      <b title="{{ cell.data.branch }}">{{ cell.data.branch }}</b>
    </div>
  `,
  standalone: false,
})
export class ContractorBranchCellTemplateComponent {
  constructor() {}
}
