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
  currentTag: WbsNode;

  constructor() {
    super();
  }

  ngOnInit(): void {}

  loadItems(cell) {
    this.categoryActiveNodes = super.loadCellLookupData(cell);
    this.currentTag = this.categoryActiveNodes.find(node => node.nodeName === cell.value); // by Id
    //todo: run eli with local for speed?
    return this.categoryActiveNodes;
  }

  onItemSelected($event, cellInfo) {
    const selectedItemId = $event.value ? $event.value[0] : null;
    const selectedNode = this.categoryActiveNodes.find((n) => n.id === selectedItemId);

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

  ngOnDestroy(): void {
    this.isAlive = false;
  }
}
