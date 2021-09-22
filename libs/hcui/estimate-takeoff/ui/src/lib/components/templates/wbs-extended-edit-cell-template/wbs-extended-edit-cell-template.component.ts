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
  categoryActiveNodes: WbsNode[];

  constructor() {
    super();
  }

  ngOnDestroy(): void {
    this.isAlive = false;
  }

  ngOnInit(): void {}

  loadItems(cell: { column: any; data?: any; component?: dxDataGrid }) {
    this.categoryActiveNodes = super.loadCellLookupData(cell);
    return this.categoryActiveNodes;
  }

  onItemSelected($event, cellInfo) {
    const nodesKeys = $event.value;
    const selectedNode = this.categoryActiveNodes.find((n) => n.id === nodesKeys[0]);

    const nodeMetadata = <any>{
      isUpdated: true,
    };

    if (selectedNode) {
      nodeMetadata.nodeId = selectedNode.id;
      nodeMetadata.value = selectedNode.nodeName;
      nodeMetadata.forestId = selectedNode.forestId;
      nodeMetadata.treeId = selectedNode.treeId;
      nodeMetadata.key = cellInfo.column.dataField;
    }

    cellInfo.setValue(nodeMetadata);
  }
}
