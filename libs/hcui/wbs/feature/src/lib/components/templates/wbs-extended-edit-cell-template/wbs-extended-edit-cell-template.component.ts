import { Component, OnDestroy, OnInit } from '@angular/core';
import { WbsNode } from '@hcworkspace/data-models/estimate-models';
import { BaseCellTemplateComponent } from '@hcworkspace/shared/user-interface/mep-grid';
import { WBSGridExtensionMethods } from '../../configuration/wbs-grid-extension-methods';

@Component({
  selector: 'mep-wbs-extended-edit-cell-template',
  templateUrl: './wbs-extended-edit-cell-template.component.html',
  styleUrls: ['./wbs-extended-edit-cell-template.component.scss'],
})
export class WbsExtendedEditCellTemplateComponent extends BaseCellTemplateComponent implements OnInit, OnDestroy {
  extensionMethods: WBSGridExtensionMethods;
  isGroupingApplied: boolean;
  isAlive = true;
  categoryActiveNodes: WbsNode[];
  selectedTags: WbsNode[] = [];
  previousCategoryActiveNodes: WbsNode[] = [];

  constructor() {
    super();
  }

  ngOnInit(): void {}

  loadItems(cell) {
    const { wbsNodes } = this.extensionMethods.loadWbsLookUpData(cell);
    //sometimes not working properly need tocheck
    // if (wbsNodes === this.previousCategoryActiveNodes) {
    //   return;
    // }
    this.categoryActiveNodes = wbsNodes;
 //   this.previousCategoryActiveNodes = this.categoryActiveNodes;
    const currentTag = this.categoryActiveNodes.find((node) => node.nodeName === cell.value);
    if (currentTag) {
      //selectedTags should contain only one element for cell update
      this.selectedTags[0] = currentTag;
    } else {
      this.selectedTags = [];
    }
console.log(this.categoryActiveNodes)
    return this.categoryActiveNodes;
  }

  onItemSelected($event, cellInfo) {
    const selectedItemId = $event.value ? $event.value[0] : null;
    const selectedNode = this.categoryActiveNodes.find((n) => n.id === selectedItemId);

    const nodeMetadata = <any>{
      isUpdated: true,
      key: cellInfo.column.dataField,
    };

    if (selectedNode) {
      nodeMetadata.nodeId = selectedNode.id;
      nodeMetadata.value = selectedNode.nodeName;
      nodeMetadata.forestId = selectedNode.forestId;
      nodeMetadata.treeId = selectedNode.treeId;
    }

    cellInfo.setValue(nodeMetadata);
  }

  ngOnDestroy(): void {
    this.isAlive = false;
  }
}
