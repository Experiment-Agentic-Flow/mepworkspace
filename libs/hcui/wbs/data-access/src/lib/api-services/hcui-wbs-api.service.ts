import { Injectable, OnDestroy, Signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { WbsNode, WbsNodeExtended, WbsTreeFilter } from '@hcworkspace/hcui/wbs/model';
import { Observable } from 'rxjs';
import { WbsFacade } from '../+state/wbs.facade';
import { HcuiWbsApi } from '../../../../api/src';
import { WbsReferenceData } from '../models/wbsReferenceData';
import { Region } from '@hcworkspace/data-models/estimate-models';
import { WbsTreeResponse } from '../..';
import { Industry } from '@hcworkspace/shared/estimating/industries/model';

@Injectable({
  providedIn: 'root',
})
export class HcuiWbsApiService implements HcuiWbsApi, OnDestroy {
  alive = true;
  readonly wbsNodesList$: Observable<WbsNode[]> = this.wbsFacade.wbsNodes$;
  readonly wbsNodesList: Signal<WbsNode[]> = this.wbsFacade.wbsNodes;
  readonly customerForestId: Signal<string> = toSignal(this.wbsFacade.customerForestId$);
  readonly allWbsNodesList$: Observable<WbsNode[]> = this.wbsFacade.allWbsNodes$;
  readonly selectedTags: Signal<WbsNodeExtended[]> = this.wbsFacade.selectedTags;
  readonly suggestedTags: Signal<WbsNodeExtended[]> = this.wbsFacade.suggestedTags;
  readonly lastCreatedNode: Signal<WbsNode> = toSignal(this.wbsFacade.lastCreatedNode$);
  readonly nodesLoaded$: Observable<boolean> = this.wbsFacade.nodesLoaded$;
  readonly createNodeSuccess$: Observable<void> = this.wbsFacade.createNodeSuccess$;
  readonly selectedCategory$: Observable<{
    id: string;
    name: string;
    treeName: string;
    forestId: string;
    industry: Industry;
  }> = this.wbsFacade.selectedCategory$;
  readonly categoryWbsTagId = this.wbsFacade.categoryWbsTagId;
  readonly isForestTreeDataLoaded: (forestId: string, treeIds: string[]) => boolean = (forestId, treeIds) =>
    this.wbsFacade.isForestTreeDataLoaded(forestId, treeIds);
  readonly getRegionalWbsReferenceData: (region: Region) => Observable<WbsReferenceData[]> = (region) =>
    this.wbsFacade.getRegionalWbsReferenceData(region);

  constructor(private wbsFacade: WbsFacade) {}

  setSelectedTags(wbsNodesExtended: WbsNodeExtended[]) {
    this.wbsFacade.setSelectedTags(wbsNodesExtended);
  }

  loadNodes(treesInformation: { forestId: string; treeId: string; deletedNodes: boolean }[]) {
    this.wbsFacade.loadNodes(treesInformation);
  }

  getCompanyCategoriesWithoutTier(region: Region, availableIndustries: Industry[]): Observable<WbsTreeResponse[]> {
    return this.wbsFacade.getCompanyCategoriesWithoutTier(region, availableIndustries);
  }

  getFilteredWbsReferenceData(wbsTreeFilter: WbsTreeFilter): Observable<WbsReferenceData[]> {
    return this.wbsFacade.getRegionalWbsReferenceDataByTierAndIndustry(wbsTreeFilter);
  }

  ngOnDestroy() {
    this.alive = false;
  }
}
