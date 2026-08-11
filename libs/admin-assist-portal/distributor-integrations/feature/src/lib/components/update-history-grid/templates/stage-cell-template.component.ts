import { Component, ChangeDetectionStrategy } from '@angular/core';

@Component({
  selector: 'mep-stage-cell-template',
  template: `
    <div
      *dxTemplate="let cell of 'stageTemplate'"
      [attr.data-test-row]="cell.rowIndex"
      [attr.data-test-field]="cell.column.dataField"
    >
      <span id="stage">{{ cell.data.transitionStatus | workflow }}</span>
    </div>
  `,
  styles: [],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class StageCellTemplateComponent {
  constructor() {}
}
