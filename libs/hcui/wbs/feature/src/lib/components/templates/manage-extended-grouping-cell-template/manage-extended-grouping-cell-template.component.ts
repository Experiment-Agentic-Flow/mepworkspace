import dxDataGrid from 'devextreme/ui/data_grid';
import { Component, Input } from '@angular/core';
import { WbsNodeExtended } from '@hcworkspace/data-models/estimate-models';
import { BaseCellTemplateComponent } from '@hcworkspace/shared/user-interface/mep-grid';
import { Guid } from 'guid-typescript';
import { WBSGridExtensionMethods } from '../../configuration/wbs-grid-extension-methods';
import { TranslocoService } from '@ngneat/transloco';
import DataSource from 'devextreme/data/data_source';

@Component({
  selector: 'mep-manage-extended-grouping-cell-template',
  templateUrl: './manage-extended-grouping-cell-template.component.html',
  styleUrls: ['./manage-extended-grouping-cell-template.component.scss'],
})
export class ManageExtendedGroupingCellTemplateComponent extends BaseCellTemplateComponent {
  @Input() extensionMethods: WBSGridExtensionMethods;
  @Input() isGroupingApplied: boolean;

  constructor(private translocoService: TranslocoService) {
    super();
  }

  getTreeName = (groupingInfo) => {
    return groupingInfo.displayValue;
  };

  onAddRowClick(groupingInfo) {
    const gridInstance: dxDataGrid = groupingInfo.component;
    let existingCategoryItem: any;

    if (groupingInfo.row.isExpanded) {
      existingCategoryItem = groupingInfo.data.items[0];
      this.handleNewRow(gridInstance, existingCategoryItem, groupingInfo.data.key);
    } else {
      existingCategoryItem = groupingInfo.data.collapsedItems[0];
      gridInstance.expandRow([groupingInfo.data.key]).then(() => {
        this.handleNewRow(gridInstance, existingCategoryItem, groupingInfo.data.key);
      });
    }
  }

  private handleNewRow(gridInstance: dxDataGrid, existingCategoryItem: any, key: string) {
    if (existingCategoryItem.isPlaceholderRow) {
      //update the placeholder row when the category has no tags
      this.updateRow(gridInstance, existingCategoryItem as WbsNodeExtended, key);
    } else {
      //insert a new row when the category has tags
      this.insertRow(gridInstance, existingCategoryItem as WbsNodeExtended, key);
    }
  }

  private insertRow(gridInstance: dxDataGrid, existingCategoryItem: WbsNodeExtended, key: string) {
    const id = Guid.create().toString();
    const newItem = {
      id: id,
      treeId: existingCategoryItem.treeId,
      treeName: key,
      forestId: this.extensionMethods.customerForestId,
      color: existingCategoryItem.color,
      isNewNode: true,
    };

    gridInstance.beginUpdate();
    const dataSource = gridInstance.getDataSource();

    //insert a new row for the grouping category
    dataSource.store().push([{ type: 'insert', data: newItem, key: id }]);

    //remove the row for a new node which was not committed
    const selectedRowData = gridInstance.getSelectedRowsData();
    this.removeEditingRow(dataSource, selectedRowData);

    this.updatePlaceholderRow(selectedRowData, dataSource, key);

    //refresh the datagrid and start editing the new row
    this.refreshDataGrid(gridInstance, newItem.id);

    gridInstance.endUpdate();
  }

  private updateRow(gridInstance: dxDataGrid, existingCategoryItem: WbsNodeExtended, key: string) {
    const newItem = {
      id: existingCategoryItem.id,
      treeId: existingCategoryItem.treeId,
      treeName: key,
      forestId: existingCategoryItem.forestId,
      nodeName: '',
      color: existingCategoryItem.color,
      isNewNode: true,
      isPlaceholderRow: true,
    };

    gridInstance.beginUpdate();
    const dataSource = gridInstance.getDataSource();

    //update the placeholder row for the empty grouping category
    dataSource.store().push([{ type: 'update', data: newItem, key: newItem.id }]);

    //remove the row for a new node which was not committed
    const selectedRowData = gridInstance.getSelectedRowsData();
    this.removeEditingRow(dataSource, selectedRowData);

    this.updatePlaceholderRow(selectedRowData, dataSource, key);

    //refresh the datagrid and start editing the new updated row
    this.refreshDataGrid(gridInstance, newItem.id);

    gridInstance.endUpdate();
  }

  private refreshDataGrid(gridInstance: dxDataGrid, newRowKey: string) {
    //refresh the datagrid and start editing the row based on the new row key
    gridInstance.refresh(true).then(() => {
      const noTagIndex = gridInstance.getRowIndexByKey(newRowKey);
      gridInstance.editRow(noTagIndex);
      gridInstance.getCellElement(noTagIndex, 'nodeName').click();
    });
  }

  private removeEditingRow(dataSource: DataSource, selectedRowData: any) {
    //remove the row for a new node which was not committed
    if (
      selectedRowData != null &&
      selectedRowData.length > 0 &&
      selectedRowData[0]?.isNewNode === true &&
      !selectedRowData[0]?.isPlaceholderRow
    ) {
      const selectedKey = selectedRowData[0].id;
      dataSource.store().push([{ type: 'remove', key: selectedKey }]);
    }
  }

  private updatePlaceholderRow(selectedRowData: any[], dataSource: DataSource, newRowKey: string) {
    //update the row for the new node from an empty category which was not committed => reactivate the placeholder row
    if (selectedRowData[0]?.isPlaceholderRow && selectedRowData[0]?.treeName !== newRowKey) {
      const newItem = {
        id: selectedRowData[0].id,
        treeId: selectedRowData[0].treeId,
        treeName: selectedRowData[0]?.treeName,
        forestId: selectedRowData[0].forestId,
        nodeName: this.translocoService.translate('workBreakdownStructure.treeNames.emptyCategory'),
        color: selectedRowData[0].color,
        isPlaceholderRow: true,
      };
      dataSource.store().push([{ type: 'update', data: newItem, key: newItem.id }]);
    }
  }
}
