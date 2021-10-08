import { Component, Input } from '@angular/core';
import { WbsNode } from '@hcworkspace/data-models/estimate-models';
import { BaseCellTemplateComponent, MEPExtensionMethods } from '@hcworkspace/shared/user-interface/mep-grid';
import { Guid } from 'guid-typescript';

@Component({
  selector: 'mep-manage-extended-grouping-cell-template',
  templateUrl: './manage-extended-grouping-cell-template.component.html',
  styleUrls: ['./manage-extended-grouping-cell-template.component.scss'],
})
export class ManageExtendedGroupingCellTemplateComponent extends BaseCellTemplateComponent {
  @Input() extensionMethods: MEPExtensionMethods;
  @Input() isGroupingApplied: boolean;

  constructor() {
    super();
  }

  getTreeName = (groupingInfo) => {
    return groupingInfo.displayValue;
  };

  addRow(groupingInfo) {
    let gridInstance = groupingInfo.component; 
    console.log(gridInstance, "gridInstance");
    gridInstance.beginUpdate();

    let id = Guid.create().toString();
    const existingCategoryItem: WbsNode = groupingInfo.data.items[0];

    const newItem = {
      id: id,
      treeId: existingCategoryItem.treeId,
      treeName: groupingInfo.data.key,
      forestId: existingCategoryItem.forestId,
      isNewNode: true
    }
    const items = [...groupingInfo.data.items, newItem];

    groupingInfo.data.items.push(newItem);
    console.log(groupingInfo, "groupingInfo");
    groupingInfo.allowEditing = true;

    gridInstance.endUpdate();
    gridInstance.saveEditData();
  }

  
}