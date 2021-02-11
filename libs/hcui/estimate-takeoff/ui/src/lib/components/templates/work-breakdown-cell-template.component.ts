import { Component, Input } from '@angular/core';
import { BaseCellTemplateComponent, MEPExtensionMethods } from '@hcworkspace/hcui/shared/ui';

@Component({
  template: `
    <div
      *dxTemplate="let cell of 'workBreakdownTemplate'"
      [attr.data-test-row]="cell.rowIndex"
      [attr.data-test-field]="cell.column.dataField"
    >
    <span *ngFor="let obj of cell.data.wbsTag">
      {{obj.nodeName}}
      <i class="ticons ticons-clear"></i>
    </span>
    </div>
  `,
  styleUrls:['./work-breakdown-cell-template.component.scss']
})
export class WorkBreakdownCellTemplateComponent extends BaseCellTemplateComponent {
  @Input() extensionMethods: MEPExtensionMethods;
  @Input() isGroupingApplied: boolean;
}
