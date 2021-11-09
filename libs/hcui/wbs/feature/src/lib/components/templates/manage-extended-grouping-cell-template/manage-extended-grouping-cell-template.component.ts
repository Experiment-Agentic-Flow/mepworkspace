import dxDataGrid from 'devextreme/ui/data_grid';
import { Component, Input } from '@angular/core';
import { WbsNode } from '@hcworkspace/data-models/estimate-models';
import { BaseCellTemplateComponent } from '@hcworkspace/shared/user-interface/mep-grid';
import { Guid } from 'guid-typescript';
import { WBSGridExtensionMethods } from '../../configuration/wbs-grid-extension-methods';

@Component({
  selector: 'mep-manage-extended-grouping-cell-template',
  templateUrl: './manage-extended-grouping-cell-template.component.html',
  styleUrls: ['./manage-extended-grouping-cell-template.component.scss'],
})
export class ManageExtendedGroupingCellTemplateComponent extends BaseCellTemplateComponent {
  @Input() extensionMethods: WBSGridExtensionMethods;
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
      gridInstance.expandRow([groupingInfo.data.key]).then(() => {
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
      forestId: this.extensionMethods.customerForestId,
      isNewNode: true,
    };

    gridInstance.beginUpdate();
    const dataSource = gridInstance.getDataSource();

    //insert a new row for the grouping category
    dataSource.store().push([{ type: 'insert', data: newItem, key: id }]);

    //remove the row for the new node which was not committed
    const selectedRowData = gridInstance.getSelectedRowsData();
    if (selectedRowData != null && selectedRowData.length > 0 && selectedRowData[0]?.isNewNode === true) {
      const selectedKey = selectedRowData[0].id;
      dataSource.store().push([{ type: 'remove', key: selectedKey }]);
    }

    //refresh the datagrid and start editing it
    gridInstance.refresh(true).then(() => {
      const rowIndex = gridInstance.getRowIndexByKey(id);
      gridInstance.editRow(rowIndex);
      gridInstance.getCellElement(rowIndex, 'nodeName').click();
    });

    gridInstance.endUpdate();
  }
}
