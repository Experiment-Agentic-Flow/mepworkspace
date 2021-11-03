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

    if (groupingInfo.data.items.length >= 1 && !groupingInfo.data.items[0].isPlaceholderRow) {
      if (groupingInfo.row.isExpanded) {
        existingCategoryItem = groupingInfo.data.items[0];
        this.addRow(gridInstance, existingCategoryItem, groupingInfo.data.key);
      } else {
        existingCategoryItem = groupingInfo.data.collapsedItems[0];
        gridInstance.expandRow([groupingInfo.data.key]).then(() => {
          this.addRow(gridInstance, existingCategoryItem, groupingInfo.data.key);
        });
      }
    } else {
        const data = groupingInfo.data.items[0];
        const newItem = {
          id: data.id.value,
          treeId: data.treeId,
          treeName: groupingInfo.data.key,
          forestId: data.forestId,
          isNewNode: true,
          isPlaceholderRow: false,
        };
        const dataSource = gridInstance.getDataSource();
        dataSource.store().push([{ type: 'update', data: newItem, key: newItem.id }]);
        gridInstance.refresh(true).then(() => {
          const noTagIndex = gridInstance.getVisibleRows().findIndex((x) => x.data.treeId === newItem.treeId);
          gridInstance.editRow(noTagIndex);
          gridInstance.getCellElement(noTagIndex, 'nodeName').click();
          gridInstance.cellValue(noTagIndex, 'nodeName', '');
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
