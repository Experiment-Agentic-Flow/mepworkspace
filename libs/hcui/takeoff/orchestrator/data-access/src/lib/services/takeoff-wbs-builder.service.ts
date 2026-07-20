import { Injectable } from '@angular/core';
import { WbsNodeExtended, WbsUpdate, WbsUpdateAction, WorkBreakdownTree } from '@hcworkspace/hcui/wbs/model';
import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';
import { TranslocoService } from '@jsverse/transloco';

@Injectable({
  providedIn: 'root',
})
export class TakeoffWbsBuilderService {
  private readonly MULTIPLE_VALUES = 'Multiple Values';
  constructor(private translocoService: TranslocoService) {}

  setWbsPropertiesForLineItem(estimateLineItem: EstimateLineItem, nodes: WbsNodeExtended[]) {
    if (nodes == null || nodes.length === 0) {
      return;
    }
    const tagsToUpdate = nodes.filter((node) => node.id && node.id !== this.MULTIPLE_VALUES);
    const tagsToRemove = nodes.filter((node) => !node.id);

    if (tagsToUpdate.length > 0) {
      this.buildWbsForLineItem(estimateLineItem, tagsToUpdate);
      this.buildWbsForAssemblyItem(estimateLineItem, tagsToUpdate);
    }

    if (tagsToRemove.length > 0) {
      this.removeWbsPropertiesForLineItem(estimateLineItem, tagsToRemove);
    }
  }

  setWbsDataForUpdate(estimateId: string, estimateLineItem: EstimateLineItem[], nodes: WbsNodeExtended[]): WbsUpdate {
    if (nodes == null || nodes.length === 0) {
      return;
    }
    let wbsUpdate: WbsUpdate = {
      estimateId: estimateId,
      lineIds: estimateLineItem.map((item) => item.id),
      workBreakdown1: null,
      workBreakdown2: null,
      workBreakdown3: null,
      workBreakdown4: null,
      workBreakdown5: null,
      workBreakdown6: null,
    };

    const tagsToUpdate = nodes.filter((node) => this.shouldIncludeNodeInUpdate(node, estimateLineItem));
    const tagsToRemove = nodes.filter((node) => !node.id);

    if (tagsToUpdate.length > 0) {
      tagsToUpdate.forEach((node) => {
        const wbsProperty = this.getProperty(node);
        wbsUpdate[wbsProperty] = {
          action: WbsUpdateAction.Set,
          value: node.nodeName,
          metadata: {
            nodeId: node.id,
            forestId: node.forestId,
            treeId: node.treeId,
            categoryName: this.translocoService.translate(`${wbsProperty}`, {}, 'en-US'),
          },
        };
      });
    }

    if (tagsToRemove.length > 0) {
      tagsToRemove.forEach((node) => {
        const wbsProperty = this.getProperty(node);
        wbsUpdate[wbsProperty] = {
          action: WbsUpdateAction.Clear,
        };
      });
    }

    return wbsUpdate;
  }

  //Set the wbs information and wbs metadata to the estimate line item
  private buildWbsForLineItem(estimateLineItem: EstimateLineItem, nodes: WbsNodeExtended[]) {
    if (!estimateLineItem.wbsMetadata) {
      estimateLineItem.wbsMetadata = {};
    }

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
    const wbsProperty = this.getProperty(node);
    estimateLineItem[wbsProperty] = node.nodeName;
    estimateLineItem.wbsMetadata[wbsProperty] = {
      nodeId: node.id,
      forestId: node.forestId,
      treeId: node.treeId,
      categoryName: this.translocoService.translate(`${wbsProperty}`, {}, 'en-US'),
    };
  }

  private removeWbsPropertiesForLineItem(estimateLineItem: EstimateLineItem, nodes: WbsNodeExtended[]) {
    if (!estimateLineItem.wbsMetadata) {
      estimateLineItem.wbsMetadata = {};
    } else {
      nodes.forEach((node) => {
        this.removePropertyAndMetadata(estimateLineItem, node);
      });
    }
  }

  private removePropertyAndMetadata(estimateLineItem: EstimateLineItem, node: WbsNodeExtended) {
    const wbsProperty = this.getProperty(node);
    estimateLineItem[wbsProperty] = null;
    delete estimateLineItem.wbsMetadata[wbsProperty];
  }

  private getProperty(node: WbsNodeExtended) {
    return node.treeName === 'Work Breakdown'
      ? 'workBreakdown1'
      : node.treeName.charAt(0).toLowerCase() + node.treeName.slice(1);
  }

  getWbsTagsForLineItems(estimateLineItems: EstimateLineItem[], wbsTreeList: WorkBreakdownTree[]): WbsNodeExtended[] {
    if (!estimateLineItems?.length) {
      return [];
    }
    const wbsTags: WbsNodeExtended[] = [];
    estimateLineItems.forEach((estimateLineItem) => {
      wbsTreeList.forEach((wbsTree) => {
        const existingMetadataKey = this.findExistingMetadataKey(estimateLineItem, wbsTree);
        if (existingMetadataKey) {
          this.handleExistingMetadataKey(existingMetadataKey, estimateLineItem, wbsTree, wbsTags);
        } else {
          this.handleNoExistingMetadataKey(wbsTree, wbsTags);
        }
      });
    });
    return wbsTags;
  }

  private findExistingMetadataKey(estimateLineItem: EstimateLineItem, wbsTree: WorkBreakdownTree) {
    return (
      estimateLineItem.wbsMetadata &&
      Object.keys(estimateLineItem.wbsMetadata).find((key) => estimateLineItem.wbsMetadata[key].treeId === wbsTree.id)
    );
  }

  private handleExistingMetadataKey(
    existingMetadataKey: string,
    estimateLineItem: EstimateLineItem,
    wbsTree: WorkBreakdownTree,
    wbsTags: WbsNodeExtended[]
  ) {
    const node = estimateLineItem.wbsMetadata[existingMetadataKey];
    // Check if the node already exists in the wbsTags array
    if (wbsTags.some((tag) => tag.id === node.nodeId)) {
      return;
    }
    // Check if for the same tree id a different node already exists in the wbsTags
    const existingTag = wbsTags.find((tag) => tag.treeId === node.treeId && tag.id !== node.nodeId);
    if (existingTag) {
      existingTag.id = this.MULTIPLE_VALUES;
      existingTag.nodeName = this.translocoService.translate('takeoffOrchestrator.multipleValues');
    } else {
      wbsTags.push({
        id: node.nodeId,
        forestId: node.forestId,
        treeId: node.treeId,
        nodeName: estimateLineItem[existingMetadataKey],
        treeName: wbsTree.name,
      } as WbsNodeExtended);
    }
  }

  private handleNoExistingMetadataKey(wbsTree: WorkBreakdownTree, wbsTags: WbsNodeExtended[]) {
    // Check if the tree id already exists in the wbsTags without tag id
    if (wbsTags.some((tag) => tag.treeId === wbsTree.id && !Boolean(tag.id))) {
      return;
    }
    // Check if for the same tree id a different node already exists in the wbsTags
    const existingTag = wbsTags.find((tag) => tag.treeId === wbsTree.id && Boolean(tag.id));
    if (existingTag) {
      existingTag.id = this.MULTIPLE_VALUES;
      existingTag.nodeName = this.translocoService.translate('takeoffOrchestrator.multipleValues');
    } else {
      wbsTags.push({ treeId: wbsTree.id, treeName: wbsTree.name } as WbsNodeExtended);
    }
  }

  private shouldIncludeNodeInUpdate(node: WbsNodeExtended, estimateLineItem: EstimateLineItem[]): boolean {
    // Filter out nodes with no id or with "Multiple Values" id
    if (!node.id || node.id === this.MULTIPLE_VALUES) {
      return false;
    }

    // Check if the node is already in all estimateLineItems' wbsMetadata
    // If this node exists in all line items, filter it out
    const wbsProperty = this.getProperty(node);
    return !estimateLineItem.every((item) => {
      if (item.wbsMetadata && item.wbsMetadata[wbsProperty]) {
        return item.wbsMetadata[wbsProperty].nodeId === node.id;
      }
      return false;
    });
  }
}
