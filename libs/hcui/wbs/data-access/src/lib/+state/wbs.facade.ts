import { Observable } from 'rxjs';
import { wbsQuery } from './wbs.selectors';
import { Injectable } from '@angular/core';
import { Store } from '@ngrx/store';
import { WbsPartialState } from './wbs.reducer';
import * as WbsActions from './wbs.actions';
import { WbsReferenceData } from '../models/wbsReferenceData';
import { WbsNode } from '@hcworkspace/data-models/estimate-models';

@Injectable({
  providedIn: 'root',
})
export class WbsFacade {
  customerWbsNodes$ = this.store.select(wbsQuery.getActiveNodes);
  lastCreatedNode$ = this.store.select(wbsQuery.getLastCreatedNode);
  customerForestId$ = this.store.select(wbsQuery.getForestId);
  nodesLoaded$ = this.store.select(wbsQuery.getNodesLoaded);
  additionalTreesToCreate$ = this.store.select(wbsQuery.getAdditionalTreesToCreate);
  lastUsedNode$ = this.store.select(wbsQuery.getLastUsedNode);
  isManageWbsSliderOpened$ = this.store.select(wbsQuery.getIsManageWbsSliderOpened);
  isWbsUpdateInProgress$ = this.store.select(wbsQuery.getIsWbsUpdateInProgress);
  deletedWbsNodes$ = this.store.select(wbsQuery.getDeletedNodes);

  constructor(private store: Store<WbsPartialState>) {}

  bulkUpdateNodes(wbsNodes: WbsNode[], forestId: string, treeId: string) {
    this.store.dispatch(WbsActions.bulkUpdateNodes({ nodes: wbsNodes, forestId: forestId, treeId: treeId }));
  }

  getWbsReferenceData(region: string, industry: string, treeName: string): Observable<WbsReferenceData> {
    return this.store.select(wbsQuery.getWbsByRegionIndustryName, {
      region: region,
      industry: industry,
      treeName: treeName,
    });
  }

  getRegionalWbsReferenceData(region: string, treeName: string): Observable<WbsReferenceData[]> {
    return this.store.select(wbsQuery.getWbsByRegionName, {
      region: region,
      treeName: treeName,
    });
  }

  prepareNodeCreation(nodeName: string) {
    this.store.dispatch(WbsActions.prepareNodeCreation({ nodeName: nodeName }));
  }

  loadNodes(treesInformation: { forestId: string; treeId: string; deletedNodes: boolean }[]) {
    this.store.dispatch(WbsActions.loadNodes({ treesInformation: treesInformation }));
  }

  setLastUserWbsNode(lastUsedNode: WbsNode) {
    this.store.dispatch(WbsActions.setLastUserWbsNode({ lastUsedNode: lastUsedNode }));
  }

  resetLastUserWbsNode() {
    this.store.dispatch(WbsActions.resetLastUserWbsNode());
  }

  toggleManageWbsSlider(opened: boolean) {
    this.store.dispatch(WbsActions.toggleManageWbsSlider({ isOpened: opened }));
  }
}
