import { Component } from '@angular/core';

@Component({
  selector: 'mep-business-rules-cell-template',
  template: `
    <div
      *dxTemplate="let cell of 'businessRulesTemplate'"
      [attr.data-test-row]="cell.rowIndex"
      [attr.data-test-field]="cell.column.dataField"
    >
      <div id="modalContainer" class="mapped-to" *transloco="let t; read: translationBaseSelector">
          <ng-select
            class="mapped-to-dropdown"
            [items]="businessRules"
            [multiple]="false"
            [clearable]="false"
            [searchable]="true"
            [appendTo]="'body'"
            [(ngModel)]="cell.data.businessRule"
            placeholder="{{t('select')}}"
            (mousewheel)="mousewheel($event)"
            >
          </ng-select>
      </div>
    </div>
  `,
})
export class BusinessRulesCellTemplateComponent {

  readonly translationBaseSelector = 'jobManagement.jobConfiguration';
  public businessRules = ["Rule 1", "Rule 2", "Rule 3"];

  constructor() {}

  public mousewheel(event: any) {
    event.stopPropagation();
  }

}
