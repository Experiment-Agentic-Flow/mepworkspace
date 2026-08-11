import { Component, ChangeDetectionStrategy } from '@angular/core';

@Component({
  selector: 'mep-url-cell-template',
  template: `
    <div
      *dxTemplate="let cell of 'urlCellTemplate'"
      [attr.data-test-row]="cell.rowIndex"
      [attr.data-test-field]="cell.column.dataField"
    >
      <modus-wc-tooltip [content]="cell.value" position="bottom" [disabled]="!cell.value">
        <span class="truncate-text">{{ cell.value ?? 'N/A' }}</span>
      </modus-wc-tooltip>
    </div>
  `,
  styles: [
    `
      .truncate-text {
        display: block;
        align-items: center;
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
export class UrlCellTemplateComponent {
  constructor() {}
}
