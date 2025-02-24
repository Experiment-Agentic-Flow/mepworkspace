import { Component } from '@angular/core';

@Component({
  selector: 'mep-line-preview-template',
  template: `
    <div
      *dxTemplate="let cell of 'linePreviewTemplate'"
      [attr.data-test-row]="cell.rowIndex"
      [attr.data-test-field]="cell.column.dataField"
    >
      <div *ngIf="cell.value" class="preview-container">
        <svg-icon
          src="assets/estimation/images/line-preview.svg"
          viewBox="0 0 24 24"
          [svgStyle]="{ 'height.px': 48, 'width.px': 48, fill: cell.value, stroke: cell.value }"
        ></svg-icon>
      </div>
    </div>
  `,
  styleUrls: ['line-preview-template.component.scss'],
  standalone: false
})
export class LinePreviewTemplateComponent {
  constructor() {}
}
