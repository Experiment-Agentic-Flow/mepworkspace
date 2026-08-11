import { Component, Input, ChangeDetectionStrategy } from '@angular/core';
import { BaseCellTemplateComponent, MEPExtensionMethods } from '@hcworkspace/shared/user-interface/mep-grid';
@Component({
  selector: 'mep-wbs-extended-grouping-cell-template',
  templateUrl: './wbs-extended-grouping-cell-template.component.html',
  styleUrls: ['./wbs-extended-grouping-cell-template.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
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

  getColor = (rowData) => {
    return rowData.collapsedItems ? rowData.collapsedItems[0].color : rowData.items[0].color;
  };
}
