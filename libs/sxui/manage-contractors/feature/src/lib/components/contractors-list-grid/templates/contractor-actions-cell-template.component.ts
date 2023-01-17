import { Component } from '@angular/core';

@Component({
  selector: 'mep-contractor-actions-cell-template',
  template: `
    <div
      *dxTemplate="let cell of 'actionsTemplate'"
      [attr.data-test-row]="cell.rowIndex"
      [attr.data-test-field]="cell.column.dataField"
      class="action-icons-wrapper"
    >
      <a><img src="/assets/images/edit.svg" /></a>
      <a><img src="/assets/images/assign.svg" /></a>
      <a><img src="/assets/images/file-upload.svg" /></a>
    </div>
  `,
})
export class ContractorActionsCellTemplateComponent {
  constructor() {}
}
