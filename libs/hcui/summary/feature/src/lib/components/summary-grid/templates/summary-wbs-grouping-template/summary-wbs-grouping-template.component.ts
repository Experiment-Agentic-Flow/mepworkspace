import { Component, Input } from '@angular/core';
import { BaseCellTemplateComponent, MEPExtensionMethods } from '@hcworkspace/shared/user-interface/mep-grid';

@Component({
  selector: 'mep-summary-wbs-grouping-template',
  templateUrl: './summary-wbs-grouping-template.component.html',
  styleUrls: ['./summary-wbs-grouping-template.component.scss'],
})
export class SummaryWbsGroupingTemplateComponent extends BaseCellTemplateComponent {
  @Input() extensionMethods: MEPExtensionMethods;
  @Input() isGroupingApplied: boolean;

  constructor() {
    super();
  }

  getTreeColor = (rowData) => {
    const cellLookupData = super.loadCellLookupData(rowData);

    if (!cellLookupData.color || !rowData.displayValue) {
      return;
    } else {
      return cellLookupData.color;
    }
  };

  getTreeName = (rowData) => {
    return rowData.displayValue;
  };
}
