import { Signal } from '@angular/core';
import { WbsNode, WbsNodeExtended } from '@hcworkspace/hcui/wbs/model';
import { Observable } from 'rxjs';
import { WbsReferenceData, WbsTreeResponse } from '@hcworkspace/hcui/wbs/data-access';
import { Region } from '@hcworkspace/data-models/estimate-models';
import { Industry } from '@hcworkspace/shared/estimating/industries/model';

/**
 * `HcuiWbsApi` - Defines state and operations that are exposed as part of the libraries public interface
 */
export abstract class HcuiWbsApi {
  wbsNodesList$: Observable<WbsNode[]>;
  wbsNodesList: Signal<WbsNode[]>;
  allWbsNodesList$: Observable<WbsNode[]>;
  allWbsReferenceData$: Observable<WbsReferenceData[]>;
  customerForestId: Signal<string>;
  lastCreatedNode: Signal<WbsNode>;
  nodesLoaded$: Observable<boolean>;
  createNodeSuccess$: Observable<void>;
  selectedCategory$: Observable<{
    id: string;
    name: string;
    treeName: string;
    forestId: string;
    industry: Industry;
  }>;
  defaultNodeCopies$: Observable<WbsNode[]>;
  deletedWbsNodes$: Observable<WbsNode[]>;
  abstract selectedTags: Signal<WbsNodeExtended[]>;
  abstract setSelectedTags(wbsNodesExtended: WbsNodeExtended[]): void;
  abstract suggestedTags: Signal<WbsNodeExtended[]>;
  abstract isForestTreeDataLoaded(forestId: string, treeIds: string[]): boolean;
  abstract getRegionalWbsReferenceData(region: Region): Observable<WbsReferenceData[]>;
  abstract loadNodes(treesInformation: { forestId: string; treeId: string; deletedNodes: boolean }[]): void;
  abstract getCompanyCategoriesWithoutTier(
    region: Region,
    availableIndustries: Industry[]
  ): Observable<WbsTreeResponse[]>;
  abstract bulkUpdateNodes(wbsNodes: WbsNode[], forestId: string, treeId: string): void;
  abstract createNode(wbsNode: WbsNode): void;
}
