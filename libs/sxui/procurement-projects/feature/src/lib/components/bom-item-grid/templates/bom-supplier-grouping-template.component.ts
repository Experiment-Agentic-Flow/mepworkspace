import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { MEPExtensionMethods } from '@hcworkspace/shared/user-interface/mep-grid';

@Component({
  selector: 'mep-bom-supplier-grouping-template',
  template: `
    <div
      id="customBomGroupCellTemplate"
      *dxTemplate="let cell of 'customBomGroupCellTemplate'"
      [attr.data-test-group-header]="cell.column.dataField"
      [attr.data-test-group-value]="cell.key"
      style="margin-left:8px"
    >
      {{
        cell?.displayValue
          ? cell.displayValue
          : ('procurementProjects.projectDetails.bomGrid.grouping.noSupplier' | transloco)
      }}
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: false,
})
export class BomSupplierGroupingTemplateComponent {
  @Input() extensionMethods: MEPExtensionMethods;
  @Input() isGroupingApplied: boolean;
}
