import dxDataGrid from 'devextreme/ui/data_grid';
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

  onAddRowClick(groupingInfo) {
    const gridInstance: dxDataGrid = groupingInfo.component;
    let existingCategoryItem: WbsNode;

    if (groupingInfo.row.isExpanded) {
      existingCategoryItem = groupingInfo.data.items[0];
      this.addRow(gridInstance, existingCategoryItem, groupingInfo.data.key);
    } else {
      existingCategoryItem = groupingInfo.data.collapsedItems[0];
      groupingInfo.component.expandRow([groupingInfo.data.key]).then(() => {
        this.addRow(gridInstance, existingCategoryItem, groupingInfo.data.key);
      });
    }
  }

  private addRow(gridInstance: dxDataGrid, existingCategoryItem: WbsNode, key: string) {
    const id = Guid.create().toString();
    const newItem = {
      id: id,
      treeId: existingCategoryItem.treeId,
      treeName: key,
      forestId: existingCategoryItem.forestId,
      isNewNode: true,
    };

    gridInstance.beginUpdate();

    const selectedKeyRowKeys = gridInstance.getSelectedRowKeys();
    let selectedKey;
    if (selectedKeyRowKeys) {
      selectedKey = selectedKeyRowKeys[0];
    }
    const dataSource = gridInstance.getDataSource();
    dataSource.store().push([
      { type: 'insert', data: newItem, key: id },
      { type: 'remove', key: selectedKey },
    ]);

    gridInstance.refresh(true).then(() => {
      const rowIndex = gridInstance.getRowIndexByKey(id);
      gridInstance.editRow(rowIndex);
      gridInstance.getCellElement(rowIndex, 'nodeName').click();
    });

    gridInstance.endUpdate();
  }
}
