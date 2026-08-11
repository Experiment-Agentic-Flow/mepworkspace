import { Component, ChangeDetectionStrategy } from '@angular/core';

@Component({
  template: `
    <ng-container *dxTemplate="let cell of 'linePreviewTemplate'">
      <mep-line-style-viewer
        style="display: flex; justify-content: center;"
        [attr.data-test-row]="cell.rowIndex"
        [attr.data-test-field]="cell.column.dataField"
        [color]="cell.value"
        [pattern]="cell.value === cell.data.lineColor ? cell.data.linePattern : 0"
        [size]="38"
      ></mep-line-style-viewer>
    </ng-container>
  `,
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class LinePreviewTemplateComponent {}
