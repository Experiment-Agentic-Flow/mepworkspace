import { Component } from '@angular/core';

@Component({
  selector: 'mep-notes-cell-template',
  template: `
    <div
    *dxTemplate="let cell of 'notesTemplate'"
    [attr.data-test-row]="cell.rowIndex"
    [attr.data-test-field]="cell.column.dataField"
    >
    <div class="dx-field notes" *transloco="let t; read: translationBaseSelector">
      <div class="dx-field-value">
        <dx-text-box placeholder="{{t('enter')}}" [(ngModel)]="cell.data.notes"></dx-text-box>
      </div>
    </div>
  `,
})
export class NotesCellTemplateComponent {

  readonly translationBaseSelector = 'jobManagement.jobConfiguration';

  constructor() {}
}
