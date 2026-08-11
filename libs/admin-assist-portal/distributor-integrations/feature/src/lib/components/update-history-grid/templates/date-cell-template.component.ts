import { Component, ChangeDetectionStrategy } from '@angular/core';

@Component({
  selector: 'mep-date-cell-template',
  template: `
    <div
      *dxTemplate="let cell of 'dateTemplate'"
      [attr.data-test-row]="cell.rowIndex"
      [attr.data-test-field]="cell.column.dataField"
    >
      <span id="date">{{ cell.data.actionDateTimeUtc | date: 'MMM d yyyy, hh:mm a z' : browserTimeZone }}</span>
    </div>
  `,
  styles: [],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class DateCellTemplateComponent {
  browserTimeZone: string = Intl.DateTimeFormat().resolvedOptions().timeZone;

  constructor() {}
}
