import { Component, ChangeDetectionStrategy } from '@angular/core';

@Component({
  selector: 'mep-date-time-cell-template',
  template: `
    <div
      *dxTemplate="let cell of 'dateTimeCellTemplate'"
      [attr.data-test-row]="cell.rowIndex"
      [attr.data-test-field]="cell.column.dataField"
    >
      <span class="truncate-text">{{ cell.value ? (cell.value + 'Z' | date: 'MM/dd/yyyy HH:mm') : 'N/A' }}</span>
    </div>
  `,
  styles: [
    `
      .truncate-text {
        display: block;
        align-items: center;
        align-content: center;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
        line-height: 1.5 !important;
      }
    `,
  ],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class DateTimeCellTemplateComponent {
  constructor() {}
}
