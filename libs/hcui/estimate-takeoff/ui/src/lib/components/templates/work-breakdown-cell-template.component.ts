import { Component, Input } from '@angular/core';
import { BaseCellTemplateComponent, MEPExtensionMethods } from '@hcworkspace/hcui/shared/ui';

@Component({
  template: `
    <div
      id="workbreakdown-template"
      *dxTemplate="let cell of 'workBreakdownTemplate'"
      [attr.data-test-row]="cell.rowIndex"
      [attr.data-test-field]="cell.column.dataField"
    >
      <span *ngFor="let wbsTag of cell.data.mepWbsTags | keyvalue">
        {{ wbsTag.value }}
      </span>
    </div>
  `,
  styleUrls: ['./work-breakdown-cell-template.component.scss'],
})
export class WorkBreakdownCellTemplateComponent extends BaseCellTemplateComponent {
  @Input() extensionMethods: MEPExtensionMethods;
  @Input() isGroupingApplied: boolean;
}
