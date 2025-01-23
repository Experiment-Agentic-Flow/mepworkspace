import { Injectable } from '@angular/core';
import { WbsNodeExtended } from '@hcworkspace/hcui/wbs/model';
import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';
import { TranslocoService } from '@ngneat/transloco';

@Injectable({
  providedIn: 'root',
})
export class TakeoffWbsBuilderService {
  public readonly MULTIPLE_VALUES = 'Multiple Values';
  constructor(private translocoService: TranslocoService) {}

  setWbsPropertiesForLineItem(estimateLineItem: EstimateLineItem, nodes: WbsNodeExtended[]) {
    if (nodes == null || nodes.length <= 0) {
      return;
    }
    this.buildWbsForLineItem(estimateLineItem, nodes);
    this.buildWbsForAssemblyItem(estimateLineItem, nodes);
  }

  //Set the wbs information and wbs metadata to the estimate line item
  private buildWbsForLineItem(estimateLineItem: EstimateLineItem, nodes: WbsNodeExtended[]) {
    //estimateLineItem.wbsMetadata = {}; //TODO: to be check if can be removed or not for old duplicate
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
      categoryName: this.translocoService.translate(`${wbsProperty}`, {}, 'en-US'),
    };
  }

  getWbsTagsForLineItems(estimateLineItems: EstimateLineItem[]): WbsNodeExtended[] {
    if (!estimateLineItems?.length) {
      return [];
    }
    const wbsTags = [];
    estimateLineItems.forEach((estimateLineItem) => {
      for (const key in estimateLineItem.wbsMetadata) {
        const node = estimateLineItem.wbsMetadata[key];
        if (wbsTags.some((tag) => tag.id === node.nodeId)) {
          continue;
        }
        const existingTagInTree = wbsTags.find((tag) => tag.treeId === node.treeId && tag.id !== node.nodeId);
        if (existingTagInTree) {
          existingTagInTree.id = this.MULTIPLE_VALUES;
          existingTagInTree.nodeName = 'Multiple Values'; //TODO: Translate
        } else {
          wbsTags.push({
            id: node.nodeId,
            forestId: node.forestId,
            treeId: node.treeId,
            nodeName: estimateLineItem[key],
            treeName: key === 'workBreakdown1' ? 'Work Breakdown' : key.charAt(0).toUpperCase() + key.slice(1),            
          });
        }
      }
    });
    return wbsTags;
  }
}
