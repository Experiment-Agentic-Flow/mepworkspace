import { Component, ChangeDetectionStrategy } from '@angular/core';

@Component({
  selector: 'mep-tooltip-cell-template',
  template: `
    <div
      class="h-100"
      *dxTemplate="let cell of 'tooltipTemplate'"
      [attr.data-test-row]="cell.rowIndex"
      [attr.data-test-field]="cell.column.dataField"
    >
      <modus-wc-tooltip [content]="cell.data[cell.column.dataField]" position="bottom">
        <span class="truncate-text">{{ cell.data[cell.column.dataField] }}</span>
      </modus-wc-tooltip>
    </div>
  `,
  styles: [
    `
      .truncate-text {
        white-space: nowrap !important;
        overflow: hidden;
        text-overflow: ellipsis;
        display: block;
      }
    `,
  ],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class TooltipCellTemplateComponent {
  constructor() {}
}
