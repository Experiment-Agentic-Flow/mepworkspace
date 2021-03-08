import { Injectable } from "@angular/core";
import { EstimateLineItem } from "@hcworkspace/data-models/estimate-models";
import { WbsNode } from "@hcworkspace/hcui/wbs/data-access";

@Injectable({
    providedIn: 'root',
  })
  export class WbsMetadataBuilder { 
      constructor() {}

      public buildWbsMetadata(estimateLineItem: EstimateLineItem, node: WbsNode) {
        const TREE_KEY: string = 'mepwbsbase';
        estimateLineItem[`${TREE_KEY}${node.treeId}`] = node.nodeName;
        estimateLineItem.wbsMetadata[`${TREE_KEY}${node.treeId}`] = {
          nodeId: node.id,
          forestId: node.forestId,
        };
      }
  }
