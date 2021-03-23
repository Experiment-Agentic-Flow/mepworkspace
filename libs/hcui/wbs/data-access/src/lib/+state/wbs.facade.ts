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
  customerWbsNodes$ = this.store.select(wbsQuery.getNodes);
  lastCreatedNode$ = this.store.select(wbsQuery.getLastCreatedNode);
  customerForestId$ = this.store.select(wbsQuery.getForestId);
  nodesLoaded$ = this.store.select(wbsQuery.getNodesLoaded);
  additionalTreesToCreate$ = this.store.select(wbsQuery.getAdditionalTreesToCreate);
  lastUsedNode$ = this.store.select(wbsQuery.getLastUsedNode);
  lastEstimateIdUsed$ = this.store.select(wbsQuery.getLastEstimateIdUsed);

  constructor(private store: Store<WbsPartialState>) {}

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

  loadNodes(forestId: string, treeId: string) {
    this.store.dispatch(WbsActions.loadNodes({ forestId: forestId, treeId: treeId }));
  }

  setLastUsedNode(lastUsedNode: WbsNode) {
    this.store.dispatch(WbsActions.setLastUsedNode({ lastUsedNode: lastUsedNode }));
  }

  setLastEstimateIdUsed(lastEstimateIdUsed: string) {
    this.store.dispatch(WbsActions.setLastEstimateIdUsed({ lastEstimateIdUsed: lastEstimateIdUsed }));
  }
}
