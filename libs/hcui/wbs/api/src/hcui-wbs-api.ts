import { createNode } from './../../data-access/src/lib/+state/wbs.actions';
import { Signal } from '@angular/core';
import { WbsNode, WbsNodeExtended } from '@hcworkspace/hcui/wbs/model';
import { Observable } from 'rxjs';

/**
 * `HcuiWbsApi` - Defines state and operations that are exposed as part of the libraries public interface
 */
export abstract class HcuiWbsApi {
  wbsNodesList$: Observable<WbsNode[]>;
  wbsNodesList: Signal<WbsNode[]>;
  allWbsNodesList$: Observable<WbsNode[]>;
  customerForestId$: Observable<string>;
  createNodeSuccess: Signal<boolean>;
  lastCreatedNode: Signal<WbsNode>;
  nodesLoaded$: Observable<boolean>;
  abstract selectedTags: Signal<WbsNodeExtended[]>;
  abstract setSelectedTags(wbsNodesExtended: WbsNodeExtended[]): void;
  abstract suggestedTags: Signal<WbsNodeExtended[]>;
  abstract isForestTreeDataLoaded(forestId: string, treeIds: string[]): boolean;
  abstract loadNodes(treesInformation: { forestId: string; treeId: string; deletedNodes: boolean }[]): void;
}
