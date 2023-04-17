import { Component } from '@angular/core';

@Component({
  selector: 'mep-property-group-template',
  template: `
    <div
    *dxTemplate="let cell of 'propertyGroupTemplate'"
    [attr.data-test-row]="cell.rowIndex"
    [attr.data-test-field]="cell.column.dataField"
    >
    <div class="dx-field notes" *transloco="let t; read: translationBaseSelector">
      <div class="dx-field-value">
        <dx-text-box placeholder="{{t('enter')}}" [(ngModel)]="cell.data.propertyGroup"></dx-text-box>
      </div>
    </div>
  `,
})
export class PropertyGroupTemplateComponent {

  readonly translationBaseSelector = 'jobManagement';

  constructor() {}
}
