import { Injectable } from '@angular/core';
import { Region } from '@hcworkspace/data-models/estimate-models';
import { Tier, WbsNode, WbsNodeExtended, WbsTreeFilter } from '@hcworkspace/hcui/wbs/model';
import { Store } from '@ngrx/store';
import { Observable } from 'rxjs';
import { WbsReferenceData } from '../models/wbsReferenceData';
import * as WbsActions from './wbs.actions';
import { WbsPartialState } from './wbs.reducer';
import { wbsQuery } from './wbs.selectors';

@Injectable({
  providedIn: 'root',
})
export class WbsFacade {
  additionalTreesToCreate$ = this.store.select(wbsQuery.getAdditionalTreesToCreate);
  allWbsReferenceData$ = this.store.select(wbsQuery.getAllWbsReferenceData);
  customerForestId$ = this.store.select(wbsQuery.getForestId);
  customerWbsNodes$ = this.store.select(wbsQuery.getFilteredActiveNodes);
  activeWbsNodes$ = this.store.select(wbsQuery.getActiveNodes);
  deletedWbsNodes$ = this.store.select(wbsQuery.getDeletedNodes);
  isWbsUpdateInProgress$ = this.store.select(wbsQuery.getIsWbsUpdateInProgress);
  lastCreatedNode$ = this.store.select(wbsQuery.getLastCreatedNode);
  nodesLoaded$ = this.store.select(wbsQuery.getNodesLoaded);
  tagsForCategory$ = this.store.select(wbsQuery.getTagsForCategory);
  defaultNodeCopies$ = this.store.select(wbsQuery.getDefaultNodeCopies);
  selectedNodesExtended$ = this.store.select(wbsQuery.getSelectedNodesExtended);
  selectedCategory$ = this.store.select(wbsQuery.getSelectedCategory);

  constructor(private store: Store<WbsPartialState>) {}

  bulkUpdateNodes(wbsNodes: WbsNode[], forestId: string, treeId: string) {
    this.store.dispatch(WbsActions.bulkUpdateNodes({ nodes: wbsNodes, forestId: forestId, treeId: treeId }));
  }

  getWbsReferenceData(wbsTreeFilter: WbsTreeFilter): Observable<WbsReferenceData> {
    return this.store.select(wbsQuery.getWbsReferenceDataTree, {
      region: wbsTreeFilter.region,
      industry: wbsTreeFilter.industry,
      tier: wbsTreeFilter.tier,
      treeName: wbsTreeFilter.treeName,
    });
  }

  getRegionalWbsReferenceDataByTier(region: Region, tier: Tier): Observable<WbsReferenceData[]> {
    return this.store.select(wbsQuery.getWbsByRegionTier, {
      region: region,
      tier: tier,
    });
  }

  getRegionalWbsReferenceDataByTierAndIndustry(wbsTreeFilter: WbsTreeFilter): Observable<WbsReferenceData[]> {
    return this.store.select(wbsQuery.getWbsByIndustryRegionTier, wbsTreeFilter);
  }

  getTreeIdColors(treeIds: string[]): Observable<{ treeId: string; color: string }[]> {
    return this.store.select(wbsQuery.getTreeIdColors, { treeIds: treeIds });
  }

  loadNodes(treesInformation: { forestId: string; treeId: string; deletedNodes: boolean }[]) {
    this.store.dispatch(WbsActions.loadNodes({ treesInformation: treesInformation }));
  }

  loadTagsForCategory(categoryInfo: { forestId: string; treeId: string; deletedTags: boolean }) {
    return this.store.dispatch(WbsActions.loadTagsForCategory({ categoryInfo: categoryInfo }));
  }

  createNode(wbsNode: WbsNode) {
    this.store.dispatch(WbsActions.createNode({ node: wbsNode }));
  }

  setSelectedNodesExtended(wbsNodesExtended: WbsNodeExtended[]) {
    this.store.dispatch(WbsActions.setSelectedNodesExtended({ wbsNodesExtended: wbsNodesExtended }));
  }

  setSelectedCategory(selectedCategory: { id: string; name: string; treeName: string; forestId: string }) {
    this.store.dispatch(WbsActions.categorySelected({ category: selectedCategory }));
  }
}
