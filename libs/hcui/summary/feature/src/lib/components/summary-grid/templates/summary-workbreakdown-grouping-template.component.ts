import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { BaseCellTemplateComponent, MEPExtensionMethods } from '@hcworkspace/shared/user-interface/mep-grid';

@Component({
  selector: 'mep-summary-workbreakdown-grouping-template',
  template: `
    <div
      *dxTemplate="let cell of 'customGroupCellTemplate'"
      [attr.data-test-group-header]="cell.column.datafield"
      [attr.data-test-group-value]="cell.key"
      style="margin-left:8px"
    >
      {{ getWorkBreakdown(cell) }}
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SummaryWorkBreakdownGroupingTemplateComponent extends BaseCellTemplateComponent {
  @Input() extensionMethods: MEPExtensionMethods;
  @Input() isGroupingApplied: boolean;

  constructor() {
    super();
  }

  getWorkBreakdown = (rowData) => {
    if(rowData.displayValue) {
        return rowData.column.caption;
    }
  };
}
