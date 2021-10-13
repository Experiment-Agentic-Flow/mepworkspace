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
    const gridInstance = groupingInfo.component;;
    gridInstance.beginUpdate();

    const id = Guid.create().toString();
    const existingCategoryItem: WbsNode = groupingInfo.data.items[0];

    const newItem = {
      id: id,
      treeId: existingCategoryItem.treeId,
      treeName: groupingInfo.data.key,
      forestId: existingCategoryItem.forestId,
      isNewNode: true
    }

    const items = gridInstance.getDataSource().items();
    console.log(items);
    const category = items.filter((item) => item.key === newItem.treeName);
    category[0].items = [...category[0].items, newItem];

    gridInstance.endUpdate();
    gridInstance.saveEditData();

    gridInstance.selectRows([id]);
    gridInstance.getCellElement(gridInstance.getRowIndexByKey(id),'nodeName').click();
  }
}