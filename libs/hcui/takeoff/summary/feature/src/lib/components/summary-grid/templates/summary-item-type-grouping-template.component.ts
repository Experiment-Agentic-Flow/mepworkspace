import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { BaseCellTemplateComponent, MEPExtensionMethods } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoService } from '@jsverse/transloco';
import { featureScopeName } from '../../../transloco.scope';
import { AssemblyCategory } from '@hcworkspace/data-models/estimate-models';

@Component({
  selector: 'mep-summary-item-type-grouping-template',
  template: `
    <div
      *dxTemplate="let cell of 'summaryItemTypeGroupingTemplate'"
      [attr.data-test-group-header]="cell.column.dataField"
      [attr.data-test-group-value]="cell.value"
      style="margin-left:8px"
    >
      {{ getItemTypeName(cell) }}
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: false,
})
export class SummaryItemTypeGroupingTemplateComponent extends BaseCellTemplateComponent {
  @Input() extensionMethods: MEPExtensionMethods;
  @Input() isGroupingApplied: boolean;

  constructor(private translocoService: TranslocoService) {
    super();
  }

  getItemTypeName = (rowData) => {
    // Check if this is a designation
    if (rowData.value == AssemblyCategory.Designation) {
      return this.translocoService.translate(`${featureScopeName}.grid.designation`);
    }

    // Return the item type value
    return rowData.value;
  };
}
