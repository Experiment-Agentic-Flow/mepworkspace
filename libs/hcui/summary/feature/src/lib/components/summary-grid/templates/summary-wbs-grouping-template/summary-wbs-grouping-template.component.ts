import { Component, Input } from '@angular/core';
import { BaseCellTemplateComponent, MEPExtensionMethods } from '@hcworkspace/shared/user-interface/mep-grid';
import dxDataGrid, { dxDataGridColumn } from 'devextreme/ui/data_grid';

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

  getTreeColor = (rowData: { displayValue?: any; data?: any; component?: dxDataGrid; column?: dxDataGridColumn; }) => {
    const { color } = super.loadCellLookupData(rowData);

    if (!color || !rowData.displayValue) {
      return;
    } else {
      return color;
    }
  };

  getTreeName = (rowData) => {
    return rowData.displayValue;
  };
}
