import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { MEPExtensionMethods } from '@hcworkspace/shared/user-interface/mep-grid';

@Component({
  selector: 'mep-summary-supplier-grouping-template',
  template: `
    <div
      id="customSupplierGroupCellTemplate"
      *dxTemplate="let cell of 'customSupplierGroupCellTemplate'"
      [attr.data-test-group-header]="cell.column.dataField"
      [attr.data-test-group-value]="cell.key"
      style="margin-left:8px"
    >
      {{ cell.displayValue ? cell.displayValue : ('summary.grouping.noSupplier' | transloco) }}
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: false,
})
export class SummarySupplierGroupingTemplateComponent {
  @Input() extensionMethods: MEPExtensionMethods;
  @Input() isGroupingApplied: boolean;
}
