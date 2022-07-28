import { Injectable } from '@angular/core';
import { WbsNodeExtended } from '@hcworkspace/data-models/estimate-models';
import { EstimateLineItem } from '@hcworkspace/hcui/estimate-takeoff/model';

@Injectable({
  providedIn: 'root',
})
export class TakeoffWbsBuilderService {
  constructor() {}

  setWbsPropertiesForLineItem(estimateLineItem: EstimateLineItem, nodes: WbsNodeExtended[]) {
    if (nodes == null || nodes.length <= 0) {
      return;
    }
    this.buildWbsForLineItem(estimateLineItem, nodes);
    this.buildWbsForAssemblyItem(estimateLineItem, nodes);
  }

  //Set the wbs information and wbs metadata to the estimate line item
  private buildWbsForLineItem(estimateLineItem: EstimateLineItem, nodes: WbsNodeExtended[]) {
    estimateLineItem.wbsMetadata = {};
    nodes.forEach((node) => {
      this.setPropertyAndMetadata(estimateLineItem, node);
    });
  }

  //Set the wbs information and wbs metadata to the assemblies items
  private buildWbsForAssemblyItem(estimateLineItem: EstimateLineItem, nodes: WbsNodeExtended[]) {
    if (estimateLineItem.isAssembly) {
      estimateLineItem.children?.forEach((item) => {
        this.buildWbsForLineItem(item, nodes);
      });
    }
  }

  private setPropertyAndMetadata(estimateLineItem: EstimateLineItem, node: WbsNodeExtended) {
    const wbsProperty =
      node.treeName === 'Work Breakdown'
        ? 'workBreakdown1'
        : node.treeName.charAt(0).toLowerCase() + node.treeName.slice(1);
    estimateLineItem[wbsProperty] = node.nodeName;
    estimateLineItem.wbsMetadata[wbsProperty] = {
      nodeId: node.id,
      forestId: node.forestId,
      treeId: node.treeId,
    };
  }
}
