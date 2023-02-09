import { Component } from '@angular/core';

@Component({
  selector: 'mep-business-rules-cell-template',
  template: `
      <div
      *dxTemplate="let cell of 'businessRulesTemplate'"
      [attr.data-test-row]="cell.rowIndex"
      [attr.data-test-field]="cell.column.dataField"
    >
    <dx-select-box class="mapped-to"
        [dataSource]="businessRules"
        [searchEnabled]="true"
        [(ngModel)]="cell.data.businessRule"
      ></dx-select-box>
    </div>
  `,
})
export class BusinessRulesCellTemplateComponent {
  constructor() {}
  public businessRules = ["Rule 1", "Rule 2", "Rule 3"]
}