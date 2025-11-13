import { Injectable, OnDestroy, Signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { WbsNode, WbsNodeExtended, WorkBreakdownTree } from '@hcworkspace/hcui/wbs/model';
import { Observable } from 'rxjs';
import { WbsFacade } from '../+state/wbs.facade';
import { HcuiWbsApi } from '../../../../api/src';
import { WbsReferenceData } from '../models/wbsReferenceData';
import { Region } from '@hcworkspace/data-models/estimate-models';
import { Industry } from '@hcworkspace/shared/estimating/industries/model';
import { WbsTreeResponse } from '../models/wbsTreeResponse';

@Injectable({
  providedIn: 'root',
})
export class HcuiWbsApiService implements HcuiWbsApi, OnDestroy {
  alive = true;
  readonly wbsNodesList$: Observable<WbsNode[]>;
  readonly wbsNodesList: Signal<WbsNode[]>;
  readonly customerForestId: Signal<string>;
  readonly allWbsNodesList$: Observable<WbsNode[]>;
  readonly allWbsReferenceData$: Observable<WbsReferenceData[]>;
  readonly selectedTags: Signal<WbsNodeExtended[]>;
  readonly suggestedTags: Signal<WbsNodeExtended[]>;
  readonly lastCreatedNode: Signal<WbsNode>;
  readonly nodesLoaded$: Observable<boolean>;
  readonly createNodeSuccess$: Observable<void>;
  readonly estimateWbsTreeList$: Observable<WorkBreakdownTree[]>;
  readonly selectedCategory$: Observable<{
    id: string;
    name: string;
    treeName: string;
    forestId: string;
    industry: Industry;
  }>;

  readonly defaultNodeCopies$: Observable<WbsNode[]>;
  readonly deletedWbsNodes$: Observable<WbsNode[]>;

  readonly isForestTreeDataLoaded: (forestId: string, treeIds: string[]) => boolean = (forestId, treeIds) =>
    this.wbsFacade.isForestTreeDataLoaded(forestId, treeIds);
  readonly getRegionalWbsReferenceData: (region: Region) => Observable<WbsReferenceData[]> = (region) =>
    this.wbsFacade.getRegionalWbsReferenceData(region);

  constructor(private wbsFacade: WbsFacade) {
    this.wbsNodesList$ = this.wbsFacade.wbsNodes$;
    this.wbsNodesList = this.wbsFacade.wbsNodes;
    this.allWbsNodesList$ = this.wbsFacade.allWbsNodes$;
    this.allWbsReferenceData$ = this.wbsFacade.allWbsReferenceData$;
    this.customerForestId = toSignal(this.wbsFacade.customerForestId$);
    this.selectedTags = this.wbsFacade.selectedTags;
    this.suggestedTags = this.wbsFacade.suggestedTags;
    this.lastCreatedNode = toSignal(this.wbsFacade.lastCreatedNode$);
    this.nodesLoaded$ = this.wbsFacade.nodesLoaded$;
    this.createNodeSuccess$ = this.wbsFacade.createNodeSuccess$;
    this.selectedCategory$ = this.wbsFacade.selectedCategory$;
    this.defaultNodeCopies$ = this.wbsFacade.defaultNodeCopies$;
    this.deletedWbsNodes$ = this.wbsFacade.deletedWbsNodes$;
  }

  setSelectedTags(wbsNodesExtended: WbsNodeExtended[]) {
    this.wbsFacade.setSelectedTags(wbsNodesExtended);
  }

  loadNodes(treesInformation: { forestId: string; treeId: string; deletedNodes: boolean }[]) {
    this.wbsFacade.loadNodes(treesInformation);
  }

  getCompanyCategoriesWithoutTier(region: Region, availableIndustries: Industry[]): Observable<WbsTreeResponse[]> {
    return this.wbsFacade.getCompanyCategoriesWithoutTier(region, availableIndustries);
  }

  bulkUpdateNodes(wbsNodes: WbsNode[], forestId: string, treeId: string) {
    this.wbsFacade.bulkUpdateNodes(wbsNodes, forestId, treeId);
  }

  createNode(wbsNode: WbsNode) {
    this.wbsFacade.createNode(wbsNode);
  }

  ngOnDestroy() {
    this.alive = false;
  }
}
