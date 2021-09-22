import { Component, OnDestroy, OnInit } from '@angular/core';
import { WbsNode } from '@hcworkspace/data-models/estimate-models';
import { BaseCellTemplateComponent, MEPExtensionMethods } from '@hcworkspace/shared/user-interface/mep-grid';
import dxDataGrid from 'devextreme/ui/data_grid';

@Component({
  selector: 'mep-wbs-extended-edit-cell-template',
  templateUrl: './wbs-extended-edit-cell-template.component.html',
  styleUrls: ['./wbs-extended-edit-cell-template.component.scss'],
})
export class WbsExtendedEditCellTemplateComponent extends BaseCellTemplateComponent implements OnInit, OnDestroy {
  extensionMethods: MEPExtensionMethods;
  isGroupingApplied: boolean;
  isAlive = true;

  constructor() {
    super();
  }

  ngOnDestroy(): void {
    this.isAlive = false;
  }

  ngOnInit(): void {}

  loadItems(cell: { column: any; data?: any; component?: dxDataGrid }) {
    const categoryActiveNodes = super.loadCellLookupData(cell);
    return categoryActiveNodes;
  }

  onItemSelected(nodeEvent: WbsNode, cellInfo) {
    const nodeMetadata = <any>{
      isUpdated: true,
      key: cellInfo.column.dataField,
    };
    debugger;

    if (nodeEvent) {
      (nodeMetadata.nodeId = nodeEvent.id),
        (nodeMetadata.value = nodeEvent.nodeName),
        (nodeMetadata.forestId = nodeEvent.forestId),
        (nodeMetadata.treeId = nodeEvent.treeId);
    }

    cellInfo.setValue(nodeMetadata);
    //if (this.isEditMode) {
    //this.itemChanged.emit(nodeEvent);
    //}
  }
}
