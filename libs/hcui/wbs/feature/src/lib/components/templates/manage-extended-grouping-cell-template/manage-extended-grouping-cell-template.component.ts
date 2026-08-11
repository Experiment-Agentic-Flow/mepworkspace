import dxDataGrid from 'devextreme/ui/data_grid';
import { Component, Input, ChangeDetectionStrategy } from '@angular/core';
import { WbsNodeExtended } from '@hcworkspace/hcui/wbs/model';
import { BaseCellTemplateComponent } from '@hcworkspace/shared/user-interface/mep-grid';
import { Guid } from 'guid-typescript';
import { WBSGridExtensionMethods } from '../../configuration/wbs-grid-extension-methods';
import { TranslocoService } from '@jsverse/transloco';

@Component({
  selector: 'mep-manage-extended-grouping-cell-template',
  templateUrl: './manage-extended-grouping-cell-template.component.html',
  styleUrls: ['./manage-extended-grouping-cell-template.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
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
      this.handleNewRow(gridInstance, existingCategoryItem, groupingInfo);
    } else {
      existingCategoryItem = groupingInfo.data.collapsedItems[0];
      gridInstance.expandRow([groupingInfo.data.key]).then(() => {
        this.handleNewRow(gridInstance, existingCategoryItem, groupingInfo);
      });
    }
  }

  private handleNewRow(gridInstance: dxDataGrid, existingCategoryItem: any, groupingInfo: any) {
    if (gridInstance.hasEditData()) {
      gridInstance.cancelEditData();
    }
    if (existingCategoryItem.isPlaceholderRow) {
      //update the placeholder row when the category has no tags
      this.updateRow(gridInstance, existingCategoryItem as WbsNodeExtended, groupingInfo);
    } else {
      //insert a new row when the category has tags
      this.insertRow(gridInstance, existingCategoryItem as WbsNodeExtended, groupingInfo);
    }
  }

  private insertRow(gridInstance: dxDataGrid, existingCategoryItem: WbsNodeExtended, groupingInfo: any) {
    const id = Guid.create().toString();
    const newItem = {
      id: id,
      treeId: existingCategoryItem.treeId,
      treeName: groupingInfo.data.key,
      forestId: this.extensionMethods.customerForestId,
      color: existingCategoryItem.color,
      isNewNode: true,
    };

    gridInstance.beginUpdate();

    const index =
      groupingInfo.data.items != null ? groupingInfo.data.items.length : groupingInfo.data.collapsedItems.length;
    const item =
      groupingInfo.data.items != null
        ? groupingInfo.data.items[index - 1]
        : groupingInfo.data.collapsedItems[index - 1];

    const changes: any = gridInstance.option('editing.changes');
    changes.push({
      type: 'insert',
      data: {
        id: id,
        treeId: existingCategoryItem.treeId,
        treeName: groupingInfo.data.key,
        forestId: this.extensionMethods.customerForestId,
        color: existingCategoryItem.color,
        isNewNode: true,
      },
      key: newItem.id,
      insertAfterKey: item?.id,
    });

    gridInstance.option('editing.changes', changes);
    gridInstance.option('editing.editRowKey', newItem.id);

    //remove the row for a new node which was not committed
    const selectedRowData = gridInstance.getVisibleRows().find((newRow) => newRow?.data?.isNewNode);
    this.removeEditingRow(gridInstance, selectedRowData);

    this.updatePlaceholderRow(selectedRowData, gridInstance, groupingInfo);

    gridInstance.endUpdate();
  }

  private updateRow(gridInstance: dxDataGrid, existingCategoryItem: WbsNodeExtended, groupingInfo: any) {
    const newItem = {
      id: existingCategoryItem.id,
      treeId: existingCategoryItem.treeId,
      treeName: groupingInfo.data.key,
      forestId: existingCategoryItem.forestId,
      nodeName: '',
      color: existingCategoryItem.color,
      isNewNode: true,
      isPlaceholderRow: true,
    };

    gridInstance.beginUpdate();

    //update the placeholder row for the empty grouping category
    const index =
      groupingInfo.data.items != null ? groupingInfo.data.items.length : groupingInfo.data.collapsedItems.length;
    const item =
      groupingInfo.data.items != null
        ? groupingInfo.data.items[index - 1]
        : groupingInfo.data.collapsedItems[index - 1];

    const changes: any = gridInstance.option('editing.changes');
    changes.push({
      type: 'update',
      data: {
        id: existingCategoryItem.id,
        treeId: existingCategoryItem.treeId,
        treeName: groupingInfo.data.key,
        forestId: existingCategoryItem.forestId,
        nodeName: '',
        color: existingCategoryItem.color,
        isNewNode: true,
        isPlaceholderRow: true,
      },
      key: newItem.id,
      insertAfterKey: item.id,
    });

    gridInstance.option('editing.changes', changes);
    gridInstance.option('editing.editRowKey', newItem.id);

    //remove the row for a new node which was not committed
    const selectedRowData = gridInstance.getVisibleRows().find((newRow) => newRow.data?.isNewNode);
    this.removeEditingRow(gridInstance, selectedRowData);

    this.updatePlaceholderRow(selectedRowData, gridInstance, groupingInfo);

    gridInstance.endUpdate();
  }

  private removeEditingRow(gridInstance: dxDataGrid, selectedRowData: any) {
    //remove the row for a new node which was not committed
    if (
      selectedRowData != null &&
      selectedRowData.data?.isNewNode === true &&
      !selectedRowData?.data.isPlaceholderRow
    ) {
      const selectedRowDataIndex = gridInstance.getRowIndexByKey(selectedRowData.data.id);
      gridInstance.deleteRow(selectedRowDataIndex);
    }
  }

  private updatePlaceholderRow(selectedRowData: any, gridInstance: dxDataGrid, groupingInfo: any) {
    //update the row for the new node from an empty category which was not committed => reactivate the placeholder row
    if (
      selectedRowData != null &&
      selectedRowData?.data?.isPlaceholderRow &&
      selectedRowData?.data?.treeName !== groupingInfo.data.key
    ) {
      let changes: any = gridInstance.option('editing.changes');
      changes = changes.filter(
        (updateEvent) => updateEvent.type !== 'update' && updateEvent.data.id !== selectedRowData?.data.id
      );

      changes.push({
        type: 'update',
        data: {
          id: selectedRowData?.data.id,
          treeId: selectedRowData?.data.treeId,
          treeName: selectedRowData?.data.treeName,
          forestId: selectedRowData?.data.forestId,
          nodeName: this.translocoService.translate('workBreakdownStructure.treeNames.emptyCategory'),
          color: selectedRowData?.data.color,
          isPlaceholderRow: true,
        },
        key: selectedRowData?.data.id,
      });

      gridInstance.option('editing.changes', changes);
    }
  }
}
