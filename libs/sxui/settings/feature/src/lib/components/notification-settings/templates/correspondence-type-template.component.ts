import { Component } from '@angular/core';

@Component({
  selector: 'mep-correspondence-type-template',
  template: `
    <div
      *dxTemplate="let cell of 'correspondenceTypeTemplate'"
      [attr.data-test-row]="cell.rowIndex"
      [attr.data-test-field]="cell.column.dataField"
    >
      <div class="type-column-wrapper" *transloco="let t; read: 'settings.settings'">
        <mep-toggle-button
          id="correspondenceChildToggleBtn"
          [labelValue]="t(cell.data.type)"
          [value]="cell.data.typeValue"
          (valueChanged)="onSwitchValueClick($event, cell)"
        ></mep-toggle-button>
      </div>
    </div>
  `,
})

export class CorrespondenceTypeTemplateComponent {
  onSwitchValueClick(event, cell) {
    cell.data.typeValue = event.value;
  }
}
