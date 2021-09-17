import { Component, Input } from '@angular/core';
import { BaseCellTemplateComponent, MEPExtensionMethods } from '@hcworkspace/shared/user-interface/mep-grid';

@Component({
  selector: 'mep-wbs-extended-grouping-cell-template',
  templateUrl: './wbs-extended-grouping-cell-template.component.html',
  styleUrls: ['./wbs-extended-grouping-cell-template.component.scss'],
})
export class WbsExtendedGroupingCellTemplateComponent extends BaseCellTemplateComponent {
  @Input() extensionMethods: MEPExtensionMethods;
  @Input() isGroupingApplied: boolean;

  constructor() {
    super();
  }

  getTreeName = (rowData) => {
    return rowData.displayValue;
  };
}
