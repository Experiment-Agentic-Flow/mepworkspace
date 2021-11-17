import { Observable } from 'rxjs';
import { wbsQuery } from './wbs.selectors';
import { Injectable } from '@angular/core';
import { Store } from '@ngrx/store';
import { WbsPartialState } from './wbs.reducer';
import * as WbsActions from './wbs.actions';
import { WbsReferenceData } from '../models/wbsReferenceData';
import { Region, Tier, WbsNode, WbsTreeFilter } from '@hcworkspace/data-models/estimate-models';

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
  isManageWbsSliderOpened$ = this.store.select(wbsQuery.getIsManageWbsSliderOpened);
  isWbsUpdateInProgress$ = this.store.select(wbsQuery.getIsWbsUpdateInProgress);
  lastCreatedNode$ = this.store.select(wbsQuery.getLastCreatedNode);
  lastUsedNode$ = this.store.select(wbsQuery.getLastUsedNode);
  nodesLoaded$ = this.store.select(wbsQuery.getNodesLoaded);
  defaultNodeCopies$ = this.store.select(wbsQuery.getDefaultNodeCopies);
  lastUsedWorkBreakdowns$ = this.store.select(wbsQuery.getLastUsedWorkBreakdowns);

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

  loadNodes(treesInformation: { forestId: string; treeId: string; deletedNodes: boolean }[]) {
    this.store.dispatch(WbsActions.loadNodes({ treesInformation: treesInformation }));
  }

  setLastUserWbsNode(lastUsedNode: WbsNode) {
    this.store.dispatch(WbsActions.setLastUserWbsNode({ node: lastUsedNode }));
  }
  resetLastUserWbsNode() {
    this.store.dispatch(WbsActions.resetLastUserWbsNode());
  }

  toggleManageWbsSlider(opened: boolean) {
    this.store.dispatch(WbsActions.toggleManageWbsSlider({ isOpened: opened }));
  }

  createNode(wbsNode: WbsNode) {
    this.store.dispatch(WbsActions.createNode({ node: wbsNode }));
  }

  resetUsedWorkBreakdowns() {
    this.store.dispatch(WbsActions.resetUsedWorkBreakdowns());
  }

  getTreeIdColors(treeIds: string[]): Observable<{ treeId: string; color: string }[]> {
    return this.store.select(wbsQuery.getTreeIdColors, { treeIds: treeIds });
  }
}
